Add-Type -AssemblyName System.Runtime.WindowsRuntime
$tts=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]::new()
$method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {$_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetGenericArguments().Count -eq 1} | Select-Object -First 1
$lines=Get-Content scenario-tools/voice.json -Raw -Encoding UTF8 | ConvertFrom-Json
foreach($p in $lines.psobject.Properties){
 $name=if($p.Name.StartsWith('f')){'Julie'}else{'Paul'}
 $tts.Voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object DisplayName -Match $name | Select-Object -First 1
 $task=$method.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($tts.SynthesizeTextToStreamAsync($p.Value[0])))
 $stream=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($task.Result)
 $file=[IO.File]::Create((Join-Path $pwd ('public/situation/'+$p.Name+'-fr.wav')))
 $stream.CopyTo($file);$file.Dispose();$stream.Dispose()
}

