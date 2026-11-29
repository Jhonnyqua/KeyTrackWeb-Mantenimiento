$projectRoot = "C:\Users\jhonn\KeyTrackWeb"
Get-ChildItem -Path $projectRoot -Recurse -Include *.js,*.jsx,*.ts,*.tsx |
ForEach-Object {
    $path = $_.FullName
    $content = Get-Content $path -Raw
    $new = [regex]::Replace($content, '<Link([^>]*?)>\s*<a([^>]*?)>(.*?)</a>\s*</Link>', '<Link$1$2>$3</Link>', 'Singleline')
    if ($new -ne $content) {
        Set-Content -Path $path -Value $new -Encoding UTF8
        Write-Host "Updated $path"
    }
}
