import { useState, useEffect, useRef } from 'react';
import { useNavigation } from '../App';
import { api } from '../api';

export default function ActiveMeeting() {
  const { navigate } = useNavigation();
  const [isRecording, setIsRecording] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState('');
  const [activeMicName, setActiveMicName] = useState('');
  
  const isRecordingRef = useRef(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const recognition = useRef<any>(null);

  useEffect(() => {
    // Attempt to access microphone on mount
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(s => {
        stream.current = s;
        
        // Get the name of the active microphone
        const audioTracks = s.getAudioTracks();
        if (audioTracks.length > 0) {
          setActiveMicName(audioTracks[0].label || 'Default System Microphone');
        }

        const recorder = new MediaRecorder(s);
        mediaRecorder.current = recorder;
        recorder.start();
        setIsRecording(true);
        isRecordingRef.current = true;

        // Start Speech Recognition
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          recognition.current = new SpeechRecognition();
          recognition.current.continuous = true;
          recognition.current.interimResults = true;
          
          let finalTranscriptBuffer = '';

          recognition.current.onresult = (event: any) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const textChunk = event.results[i][0].transcript;
              if (event.results[i].isFinal) {
                let cleanChunk = textChunk.trim();
                if (cleanChunk && !cleanChunk.match(/[.!?]$/)) {
                  cleanChunk += '.';
                }
                finalTranscriptBuffer += cleanChunk + ' ';
              } else {
                interimTranscript += textChunk;
              }
            }
            
            // Update the UI with both final and interim text
            setTranscript((finalTranscriptBuffer + ' ' + interimTranscript).trim());
          };
          
          recognition.current.onerror = (event: any) => {
            console.error('Speech recognition error', event.error);
            // Ignore no-speech errors, don't crash
          };
          
          recognition.current.onend = () => {
            // Auto-restart if the browser stops listening but the user hasn't stopped recording
            if (isRecordingRef.current && recognition.current) {
              try {
                recognition.current.start();
              } catch (e) {
                console.error("Failed to restart speech recognition:", e);
              }
            }
          };
          
          recognition.current.start();
        } else {
          console.warn("Speech recognition not supported in this browser.");
        }
      })
      .catch(err => {
        console.error('Microphone access denied or not available:', err);
        setError('Microphone access denied. Please allow microphone permissions to record.');
      });

    return () => {
      // Cleanup on unmount
      if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
        mediaRecorder.current.stop();
      }
      if (stream.current) {
        stream.current.getTracks().forEach(track => track.stop());
      }
      if (recognition.current) {
        recognition.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRecording) {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStop = async () => {
    if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
      mediaRecorder.current.stop();
    }
    if (stream.current) {
      stream.current.getTracks().forEach(track => track.stop());
    }
    if (recognition.current) {
      recognition.current.stop();
    }
    
    setIsRecording(false);
    isRecordingRef.current = false;
    setIsProcessing(true);

    try {
      const finalTranscript = transcript.trim() || 'No audio was transcribed. Please ensure you spoke clearly.';
      const meetingId = await api.saveRealMeeting(finalTranscript);
      navigate('Meeting Details', { meetingId, meetingName: 'Live Recorded Meeting' });
    } catch (err) {
      console.error(err);
      navigate('Dashboard');
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ 
      padding: '0 24px', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      position: 'relative'
    }}>
      {error ? (
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#ff4d4f', marginBottom: 16 }}>Error</h2>
          <p>{error}</p>
          <button className="btn-secondary" style={{ marginTop: 24 }} onClick={() => navigate('Dashboard')}>
            Return to Dashboard
          </button>
        </div>
      ) : isProcessing ? (
        <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease-in-out' }}>
          <div className="spinner" style={{ 
            width: 50, height: 50, border: '4px solid var(--border-color)', 
            borderTopColor: 'var(--brand-primary)', borderRadius: '50%', 
            animation: 'spin 1s linear infinite', margin: '0 auto 24px' 
          }}></div>
          <h2>Processing AI Transcript...</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Analyzing audio and generating action items.</p>
          <style>{`
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          `}</style>
        </div>
      ) : (
        <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease-in-out', width: '100%', maxWidth: 600 }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: 12,
            marginBottom: 24 
          }}>
            <div style={{ 
              width: 16, 
              height: 16, 
              backgroundColor: '#ff4d4f', 
              borderRadius: '50%', 
              animation: 'pulse 1.5s infinite' 
            }}></div>
            <span style={{ fontSize: 24, fontWeight: 600, color: '#ff4d4f', letterSpacing: 1 }}>RECORDING</span>
          </div>
          
          <div style={{ fontSize: 72, fontWeight: 300, fontFamily: 'monospace', marginBottom: 24, color: 'var(--text-primary)' }}>
            {formatTime(timeElapsed)}
          </div>

          <div style={{
            display: 'inline-block',
            padding: '8px 16px',
            backgroundColor: 'var(--bg-tertiary)',
            borderRadius: '24px',
            border: '1px solid var(--border-color)',
            marginBottom: 24,
            fontSize: 14,
            color: 'var(--text-secondary)'
          }}>
            🎙️ <strong>Using:</strong> {activeMicName || 'Default System Microphone'}
            <div style={{ marginTop: 4, fontSize: 12, opacity: 0.8 }}>
              Wrong mic? Click the 🎤 icon in your Chrome address bar to change it.
            </div>
          </div>

          <div style={{
            width: '100%',
            height: '150px',
            backgroundColor: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: 48,
            overflowY: 'auto',
            textAlign: 'left',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
          }}>
            <p style={{ color: transcript ? 'var(--text-primary)' : 'var(--text-tertiary)', fontStyle: transcript ? 'normal' : 'italic', margin: 0, lineHeight: '1.6' }}>
              {transcript || "Listening for speech..."}
            </p>
          </div>

          <button 
            className="btn-primary" 
            style={{ 
              padding: '16px 32px', 
              fontSize: 18, 
              backgroundColor: '#ff4d4f', 
              color: 'white',
              boxShadow: '0 4px 12px rgba(255, 77, 79, 0.4)'
            }} 
            onClick={handleStop}
          >
            ⏹ Stop & Transcribe
          </button>

          <style>{`
            @keyframes pulse {
              0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(255, 77, 79, 0.7); }
              70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(255, 77, 79, 0); }
              100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(255, 77, 79, 0); }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
