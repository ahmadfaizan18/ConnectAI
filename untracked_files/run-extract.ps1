# Run extract-structure.mjs for all 13 batches
$UA_DIR = "C:\Users\lenovo\Desktop\SocialEcho\.ua"
$tmpDir = "${UA_DIR}\tmp"
$pluginRoot = "C:\Users\lenovo\.agents\skills\understand"

# Set NODE_PATH for core package
$env:NODE_PATH = Join-Path $pluginRoot "packages\core\dist"

for ($i = 1; $i -le 13; $i++) {
    Write-Host `n=== Processing batch $i === -NoNewline
    
    $inputFile = Join-Path $tmpDir `ua-file-analyzer-input-${i}.json`
    $outputFile = Join-Path $tmpDir `ua-file-extract-results-${i}.json`
    
    if (-not (Test-Path $inputFile)) {
        Write-Host "FAILED - input missing"
        continue
    }
    
    try {
        # Run the extract-structure script
        # Need to use the full node path with ESM resolution
        $command = "node $inputFile $outputFile"
        Write-Host "Running: $command"
        
        # We need to make sure the core package is resolvable
        $dotnetCommand = & node $inputFile $outputFile 2>&1
        $exitCode = $?
        
        if ($exitCode -eq 0 -and (Test-Path $outputFile)) {
            Write-Host "SUCCESS"
        } else {
            Write-Host "FAILED (exit code: $exitCode)"
        }
    } catch {
        Write-Host "ERROR"
    }
}

Write-Host "`nAll batches processed."