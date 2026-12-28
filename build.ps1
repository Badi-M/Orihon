# Orihon.exe derler. Windows'un kendi C# derleyicisini kullanır, kurulum gerekmez.
param([string]$Version = '1.0.0', [string]$Repo = '', [string]$Out = '', [string]$Define = '')
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
if (-not $Out) { $Out = Join-Path $root 'Orihon.exe' }
if (-not $Repo -and (Test-Path (Join-Path $root '.git'))) {
  $url = git -C $root config --get remote.origin.url
  if ($url -match 'github\.com[:/](.+?)(\.git)?$') { $Repo = $Matches[1] }
}
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('orihon-' + [guid]::NewGuid())
New-Item -ItemType Directory $tmp | Out-Null
[IO.File]::WriteAllText("$tmp\repo.txt", $Repo)
[IO.File]::WriteAllText("$tmp\v.cs", "[assembly:System.Reflection.AssemblyVersion(`"$Version.0`")][assembly:System.Reflection.AssemblyFileVersion(`"$Version.0`")][assembly:System.Reflection.AssemblyTitle(`"Orihon`")][assembly:System.Reflection.AssemblyProduct(`"Orihon`")]")
$a = @('/nologo', '/codepage:65001', '/target:winexe', '/optimize+', "/out:$Out", "/win32icon:$root\app\orihon.ico", '/r:System.Web.Extensions.dll', '/r:System.Windows.Forms.dll', "/resource:$tmp\repo.txt,repo")
if ($Define) { $a += "/define:$Define" }
Get-ChildItem "$root\docs" -File | Where-Object { $_.Name -notin '.nojekyll', 'sw.js' } | ForEach-Object { $a += "/resource:$($_.FullName),web/$($_.Name)" }
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" @a "$root\app\Orihon.cs" "$tmp\v.cs"
$code = $LASTEXITCODE
Remove-Item -Recurse -Force $tmp
if ($code) { throw "Derleme başarısız ($code)" }
"{0}  v{1}  {2:n0} KB  repo: {3}" -f $Out, $Version, ((Get-Item $Out).Length / 1KB), $Repo
