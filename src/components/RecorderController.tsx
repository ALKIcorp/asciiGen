import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useStore } from '../store/store';

export const RecorderController = () => {
    const { gl } = useThree();
    const isRecording = useStore(state => state.isRecording);
    const setIsRecording = useStore(state => state.setIsRecording);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        if (isRecording) {
            // Start Recording
            try {
                const canvas = gl.domElement;
                const stream = canvas.captureStream(60); // 60 FPS
                const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
                    ? 'video/webm;codecs=vp9'
                    : 'video/webm';

                const recorder = new MediaRecorder(stream, {
                    mimeType,
                    videoBitsPerSecond: 8000000 // 8 Mbps
                });

                recorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        chunksRef.current.push(e.data);
                    }
                };

                recorder.onstop = () => {
                    const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                    chunksRef.current = [];

                    // Download
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `ascii_gen_2047_${Date.now()}.webm`;
                    a.click();
                    URL.revokeObjectURL(url);
                };

                recorder.start();
                mediaRecorderRef.current = recorder;
                console.log("Recording started");
            } catch (e) {
                console.error("Failed to start recording:", e);
                setIsRecording(false);
            }
        } else {
            // Stop Recording
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
                console.log("Recording stopped");
            }
        }
    }, [isRecording, gl, setIsRecording]);

    return null;
};
