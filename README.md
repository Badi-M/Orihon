# Orihon 折本

Oyun temalı Japonca antrenmanı. Alfabe, Japonca talimatla origami, dersler, kelime savaşları, minigame'ler ve yazdırılabilir el yazısı ödevleri.
Windows'ta tek dosyalık `Orihon.exe`, telefonda ve diğer cihazlarda GitHub Pages üzerinden çalışır.

## GitHub'a yükleme

1. GitHub'da **herkese açık** (Public) bir depo aç. Varsayılan dal adı `main` olsun.
2. Bu klasörün **içindekileri** yükle (**Add file > Upload files**, sürükle bırak). `.github` klasörünün de gittiğinden emin ol.
3. **Settings > Pages**: Source = *Deploy from a branch*, Branch = `main`, klasör = `/docs`. Site birkaç dakikada `https://KULLANICI.github.io/DEPO/` adresinde açılır.
4. **Actions** sekmesinde "Exe yayımla" işi bitince sağdaki **Releases** bölümünde `Orihon.exe` görünür. Bundan sonra oradaki exe'yi kullan: depo adı içinde kayıtlıdır ve yeni sürümleri kendisi bulur.

## Güncelleme

`docs/`, `app/` veya `build.ps1` dosyalarında `main` dalına gönderilen her değişiklik siteyi günceller ve yeni bir exe sürümü çıkarır. Exe açılışta (ve açıkken 3 saatte bir) sürümü denetler, yenisini kendiliğinden indirip kurar; yeniden açılınca yeni sürüm çalışır. Bu, Ayarlar sayfasından kapatılabilir. İndirilen dosya GitHub'ın verdiği SHA-256 özetiyle doğrulanır.

## İçerik ekleme

Kelime ve cümlelerin hepsi `docs/data.js` içinde, biçimi dosyanın başında yazıyor.

## Bilgisayarda derleme

`build.ps1` Windows'la gelen C# derleyicisini kullanır, kurulum gerekmez:

    powershell -ExecutionPolicy Bypass -File build.ps1 -Repo KULLANICI/DEPO

İlerleme `%LOCALAPPDATA%\Orihon\save.json` dosyasında durur. Oyun adları yalnızca tema belirtmek içindir; bu, resmî olmayan bir hayran projesidir ve oyunların görsellerini kullanmaz.
