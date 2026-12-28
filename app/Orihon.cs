// Orihon masaüstü kabuğu. docs/ klasörü exe'nin içine gömülüdür; Edge'in uygulama penceresinde açılır.
// Windows ile gelen csc.exe ile derlenir (C# 5), ek kütüphane yoktur.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

static class Orihon
{
#if TESTAPI
    const string Api = "http://localhost:47999/", Dl = "http://localhost:47999/";
#else
    const string Api = "https://api.github.com/", Dl = "https://github.com/";
#endif
    static readonly string Exe = Application.ExecutablePath;
    static readonly string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Orihon");
    static readonly string SaveFile = Path.Combine(Data, "save.json"), RepoFile = Path.Combine(Data, "repo.txt"), PortFile = Path.Combine(Data, "port.txt");
    static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 20000000 };
    static readonly object SaveLock = new object(), UpdateLock = new object();
    static HttpListener http; static int port; static Process browser; static DateTime ping = DateTime.UtcNow;
    static string ready;   // diske yerleştirilmiş, yeniden açılınca çalışacak sürüm

    static string Version { get { return Assembly.GetExecutingAssembly().GetName().Version.ToString(3); } }
    static string Repo
    {
        get
        {
            try { if (File.Exists(RepoFile)) return File.ReadAllText(RepoFile).Trim(); } catch (IOException) { }
            using (var r = new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("repo"))) return r.ReadToEnd().Trim();
        }
    }

    [STAThread]
    static void Main(string[] args)
    {
        if (args.Length == 2 && args[0] == "--after")   // güncellemeden sonra eski kopyanın kapanmasını bekle
            try { Process.GetProcessById(int.Parse(args[1])).WaitForExit(15000); } catch (ArgumentException) { }
        Directory.CreateDirectory(Data);
        bool first;
        using (var mutex = new Mutex(true, "Local\\OrihonApp", out first))
        {
            if (!first) { try { port = int.Parse(File.ReadAllText(PortFile)); OpenWindow(); } catch (Exception) { } return; }
            try { File.Delete(Exe + ".old"); } catch (Exception) { }
            ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072;   // TLS 1.2
            if (!Listen()) { MessageBox.Show("Orihon yerel bağlantı noktası açamadı (47830-47839 dolu).", "Orihon"); return; }
            File.WriteAllText(PortFile, port.ToString());
            new Thread(Serve) { IsBackground = true }.Start();
            bool own = OpenWindow();
            var started = DateTime.UtcNow;
            if (own) browser.WaitForExit();
            // Pencere başka bir tarayıcı sürecine devredildiyse sayfanın sinyali kesilene kadar bekle.
            if (!own || (DateTime.UtcNow - started).TotalSeconds < 6)
                do Thread.Sleep(2000); while ((DateTime.UtcNow - ping).TotalSeconds < 150);
            Thread.Sleep(300);
            http.Close();
        }
    }

    static bool Listen()
    {
        for (port = 47830; port < 47840; port++)
        {
            http = new HttpListener(); http.Prefixes.Add("http://localhost:" + port + "/");
            try { http.Start(); return true; } catch (HttpListenerException) { }
        }
        return false;
    }

    static bool OpenWindow()
    {
        string url = "http://localhost:" + port + "/";
        string[] roots = { Environment.GetEnvironmentVariable("ProgramFiles(x86)"), Environment.GetEnvironmentVariable("ProgramFiles"), Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData) };
        foreach (string rel in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" })
            foreach (string root in roots)
            {
                if (string.IsNullOrEmpty(root) || !File.Exists(Path.Combine(root, rel))) continue;
                browser = Process.Start(new ProcessStartInfo(Path.Combine(root, rel),
                    "--app=" + url + " --user-data-dir=\"" + Path.Combine(Data, "pencere") + "\" --no-first-run --no-default-browser-check --disable-background-mode --disable-sync --start-maximized") { UseShellExecute = false });
                return browser != null;
            }
        Process.Start(url); return false;
    }

    static void Serve()
    {
        while (http.IsListening)
        {
            HttpListenerContext c;
            try { c = http.GetContext(); } catch (Exception) { return; }
            ThreadPool.QueueUserWorkItem(delegate
            {
                try { Handle(c); }
                catch (Exception e) { try { c.Response.StatusCode = 500; Send(c, "application/json", Err(e.Message)); } catch (Exception) { } }
            });
        }
    }

    static readonly Dictionary<string, string> Types = new Dictionary<string, string> { { ".html", "text/html" }, { ".css", "text/css" }, { ".js", "text/javascript" }, { ".svg", "image/svg+xml" }, { ".json", "application/json" }, { ".png", "image/png" }, { ".jpg", "image/jpeg" }, { ".webp", "image/webp" } };

    static void Handle(HttpListenerContext c)
    {
        string path = c.Request.Url.AbsolutePath.Trim('/'); bool post = c.Request.HttpMethod == "POST";
        c.Response.Headers["Cache-Control"] = "no-cache"; c.Response.Headers["X-Content-Type-Options"] = "nosniff";
        if (!path.StartsWith("api/"))
        {
            if (path == "") path = "index.html";
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("web/" + path))
            {
                string type;
                if (s == null || !Types.TryGetValue(Path.GetExtension(path), out type)) { c.Response.StatusCode = 404; c.Response.Close(); return; }
                var m = new MemoryStream(); s.CopyTo(m); Send(c, type, m.ToArray()); return;
            }
        }
        // Başka bir web sitesi bu yerel uçları kullanamasın.
        if (post && c.Request.Headers["Origin"] != "http://localhost:" + port) { c.Response.StatusCode = 403; c.Response.Close(); return; }
        string body = "";
        if (post) using (var r = new StreamReader(c.Request.InputStream, Encoding.UTF8)) body = r.ReadToEnd();
        string res;
        switch ((post ? "POST " : "GET ") + path.Substring(4))
        {
            case "GET ping": ping = DateTime.UtcNow; res = "{}"; break;
            case "GET info": ping = DateTime.UtcNow; res = Info(); break;
            case "GET save": lock (SaveLock) res = File.Exists(SaveFile) ? File.ReadAllText(SaveFile) : "null"; break;
            case "POST save":
                Json.DeserializeObject(body);   // bozuk veri kaydı ezmesin
                lock (SaveLock)
                {
                    File.WriteAllText(SaveFile + ".tmp", body);
                    if (File.Exists(SaveFile)) File.Replace(SaveFile + ".tmp", SaveFile, SaveFile + ".bak"); else File.Move(SaveFile + ".tmp", SaveFile);
                }
                res = "{}"; break;
            case "POST repo":
                string repo = Convert.ToString(((Dictionary<string, object>)Json.DeserializeObject(body))["repo"]);
                repo = Regex.Replace(repo, @"^https://github\.com/|\.git$|/$", "");
                if (!ValidRepo(repo)) { res = Err("Depo adını kullanici/repo biçiminde yaz."); break; }
                File.WriteAllText(RepoFile, repo); res = Info(); break;
            case "GET check": try { res = Json.Serialize(Latest()); } catch (Exception e) { res = Err(Explain(e)); } break;
            case "POST update": try { lock (UpdateLock) Update(); res = "{}"; } catch (Exception e) { res = Err(Explain(e)); } break;
            case "POST restart":
                Send(c, "application/json", Encoding.UTF8.GetBytes("{}")); Restart(); return;
            default: c.Response.StatusCode = 404; res = "{}"; break;
        }
        Send(c, "application/json", Encoding.UTF8.GetBytes(res));
    }

    static void Send(HttpListenerContext c, string type, byte[] b)
    {
        c.Response.ContentType = type + "; charset=utf-8"; c.Response.ContentLength64 = b.Length;
        c.Response.OutputStream.Write(b, 0, b.Length); c.Response.Close();
    }
    static void Send(HttpListenerContext c, string type, string s) { Send(c, type, Encoding.UTF8.GetBytes(s)); }
    static string Err(string m) { return Json.Serialize(new Dictionary<string, object> { { "error", m } }); }
    static string Info() { return Json.Serialize(new Dictionary<string, object> { { "version", Version }, { "repo", Repo } }); }
    static bool ValidRepo(string r) { return Regex.IsMatch(r, @"^[A-Za-z0-9-]{1,39}/[A-Za-z0-9._-]{1,100}$"); }

    static string Explain(Exception e)
    {
        var w = e as WebException; if (w == null) return e.Message;
        var r = w.Response as HttpWebResponse; if (r == null) return "GitHub'a ulaşılamadı. İnternet bağlantını kontrol et.";
        if (r.StatusCode == HttpStatusCode.NotFound) return "Bu depoda yayımlanmış bir sürüm yok. Depo herkese açık mı ve Actions tamamlandı mı?";
        return "GitHub yanıtı: " + (int)r.StatusCode;
    }

    static WebClient Client() { var w = new WebClient { Encoding = Encoding.UTF8 }; w.Headers["User-Agent"] = "Orihon"; return w; }

    static Dictionary<string, object> Latest()
    {
        if (!ValidRepo(Repo)) throw new Exception("Önce GitHub deposunu yaz (kullanici/repo).");
        Dictionary<string, object> rel;
        using (var w = Client()) rel = (Dictionary<string, object>)Json.DeserializeObject(w.DownloadString(Api + "repos/" + Repo + "/releases/latest"));
        string tag = Convert.ToString(rel["tag_name"]).TrimStart('v'); Version latest;
        if (!System.Version.TryParse(tag, out latest)) throw new Exception("Son sürümün etiketi okunamadı: " + tag);
        var res = new Dictionary<string, object> { { "latest", tag }, { "newer", latest > new Version(Version) }, { "ready", ready } };
        foreach (object o in (object[])rel["assets"])
        {
            var a = (Dictionary<string, object>)o;
            if (Convert.ToString(a["name"]) != "Orihon.exe") continue;
            res["url"] = a["browser_download_url"]; res["digest"] = a.ContainsKey("digest") ? a["digest"] : null;
        }
        return res;
    }

    static void Update()
    {
        var rel = Latest();
        if (!(bool)rel["newer"]) throw new Exception("Zaten son sürümdesin.");
        if (ready == (string)rel["latest"]) return;
        string url = rel.ContainsKey("url") ? Convert.ToString(rel["url"]) : "", digest = rel.ContainsKey("digest") ? Convert.ToString(rel["digest"]) : "";
        if (!url.StartsWith(Dl + Repo + "/releases/download/", StringComparison.OrdinalIgnoreCase)) throw new Exception("Sürümde Orihon.exe bulunamadı.");
        byte[] b; using (var w = Client()) b = w.DownloadData(url);
        string hash; using (var sha = SHA256.Create()) hash = "sha256:" + BitConverter.ToString(sha.ComputeHash(b)).Replace("-", "").ToLowerInvariant();
        if (hash != digest) throw new Exception("İndirilen dosya doğrulanamadı, güncelleme yapılmadı.");
        try
        {
            File.WriteAllBytes(Exe + ".new", b);
            if (ready != null) { File.Delete(Exe); File.Move(Exe + ".new", Exe); ready = (string)rel["latest"]; return; }   // çalışan kopya zaten .old
            File.Delete(Exe + ".old");
            File.Move(Exe, Exe + ".old");   // çalışan exe silinemez ama yeniden adlandırılabilir
            try { File.Move(Exe + ".new", Exe); } catch (Exception) { File.Move(Exe + ".old", Exe); throw; }
            ready = (string)rel["latest"];
        }
        catch (UnauthorizedAccessException) { throw new Exception("Exe'nin bulunduğu klasöre yazılamıyor. Exe'yi Belgeler gibi bir klasöre taşı."); }
    }

    static void Restart()
    {
        Process.Start(new ProcessStartInfo(Exe, "--after " + Process.GetCurrentProcess().Id) { UseShellExecute = false });
        try { if (browser != null && !browser.HasExited) { browser.CloseMainWindow(); if (!browser.WaitForExit(2500)) browser.Kill(); } } catch (Exception) { }
        Environment.Exit(0);
    }
}
