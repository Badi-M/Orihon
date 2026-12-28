# app/orihon.ico dosyasını yeniden çizer (docs/icon.svg ile aynı turna).
Add-Type -AssemblyName System.Drawing
$parts = @(@('#B9CBD8','92,24 60,58 66,70'),@('#C6D5E0','44,60 40,10 60,56'),@('#E4ECF1','8,30 40,58 34,68'),@('#C9304B','8,30 4,40 14,36'),@('#FFFFFF','48,62 66,6 70,60'),@('#F2F6F8','34,66 50,56 50,86'),@('#C6D5E0','50,56 70,66 50,86'))
$pngs = foreach ($n in 256,64,48,32,16) {
  $b = New-Object Drawing.Bitmap $n,$n; $g = [Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $k = $n / 100
  $p = New-Object Drawing.Drawing2D.GraphicsPath; $d = 36 * $k
  $p.AddArc(0,0,$d,$d,180,90); $p.AddArc($n-$d,0,$d,$d,270,90); $p.AddArc($n-$d,$n-$d,$d,$d,0,90); $p.AddArc(0,$n-$d,$d,$d,90,90); $p.CloseFigure()
  $g.SetClip($p); $g.Clear([Drawing.ColorTranslator]::FromHtml('#1F3A5F'))
  function Fill($hex, $pts, $s, $o) { $a = $pts -split ' ' | ForEach-Object { $x,$y = $_ -split ','; New-Object Drawing.PointF (([double]$x*$s+$o)*$k),(([double]$y*$s+$o)*$k) }; $br = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml($hex)); $g.FillPolygon($br, [Drawing.PointF[]]$a) }
  Fill '#C9304B' '0,74 30,62 60,76 100,60 100,100 0,100' 1 0
  foreach ($q in $parts) { Fill $q[0] $q[1] .76 12 }
  $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); ,@($n, $m.ToArray())
}
$f = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $f; $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$pngs.Count); $off = 6 + 16 * $pngs.Count
foreach ($p in $pngs) { $s = [byte]($p[0] % 256); $w.Write($s); $w.Write($s); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$p[1].Length); $w.Write([uint32]$off); $off += $p[1].Length }
foreach ($p in $pngs) { $w.Write([byte[]]$p[1]) }
[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'orihon.ico'), $f.ToArray())
