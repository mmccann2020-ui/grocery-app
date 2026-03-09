import { useState, useRef, useEffect, useCallback } from 'react';
import { createWorker } from 'tesseract.js';
import { parseItems } from '../../utils/parseItems';
import styles from './ImageImport.module.css';

function cleanOcrText(ocrOutput) {
  return ocrOutput
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !/^(alexa shopping list|shopping list|add item|my list)/i.test(line))
    .filter((line) => line.length > 1)
    .map((line) => line.replace(/^[oO0□■●◯☐☑✓✔]\s*/, ''))
    .filter((line) => line.length > 0)
    .join('\n');
}

export default function ImageImport({ onImport, onClose }) {
  const [phase, setPhase] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [imageUrl, setImageUrl] = useState(null);
  const [rawText, setRawText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);
  const workerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      workerRef.current?.terminate();
    };
  }, [imageUrl]);

  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setErrorMsg('Please select an image file (JPEG, PNG, etc.)');
      setPhase('error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image is too large. Please use an image under 10MB.');
      setPhase('error');
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setPhase('processing');
    setProgress(0);

    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });
      workerRef.current = worker;

      const { data: { text } } = await worker.recognize(file);
      await worker.terminate();
      workerRef.current = null;

      const cleaned = cleanOcrText(text);
      setRawText(cleaned);
      setPhase('preview');
    } catch {
      setErrorMsg('OCR failed. The image may be unclear or too small. Please try again.');
      setPhase('error');
    }
  }, []);

  function handleImport() {
    const items = parseItems(rawText);
    if (items.length === 0) return;
    onImport(items);
    onClose();
  }

  function handleRetry() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setRawText('');
    setErrorMsg('');
    setProgress(0);
    setPhase('idle');
  }

  const preview = rawText.trim() ? parseItems(rawText) : [];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Import from Screenshot</h2>
          <button className="btn-icon" onClick={onClose}>&times;</button>
        </div>

        {phase === 'idle' && (
          <>
            <p className={styles.hint}>
              Take a screenshot of your Alexa shopping list, then upload it here.
            </p>

            <div
              className={styles.dropZone}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.classList.add(styles.dragOver);
              }}
              onDragLeave={(e) => e.currentTarget.classList.remove(styles.dragOver)}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove(styles.dragOver);
                handleFile(e.dataTransfer.files[0]);
              }}
            >
              <span className={styles.dropIcon}>📷</span>
              <span className={styles.dropText}>Tap to upload or take a photo</span>
              <span className={styles.dropHint}>JPEG, PNG up to 10MB</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files[0])}
              className={styles.hiddenInput}
            />
          </>
        )}

        {phase === 'processing' && (
          <div className={styles.processingState}>
            {imageUrl && <img src={imageUrl} alt="Uploaded" className={styles.thumbnail} />}
            <div className={styles.progressContainer}>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
              <span className={styles.progressText}>Reading image... {progress}%</span>
            </div>
          </div>
        )}

        {phase === 'preview' && (
          <>
            <p className={styles.hint}>
              Review and edit the text below, then import your items.
            </p>

            {imageUrl && <img src={imageUrl} alt="Source" className={styles.thumbnailSmall} />}

            <textarea
              className={styles.textarea}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={6}
            />

            {preview.length > 0 && (
              <div className={styles.preview}>
                <span className={styles.previewLabel}>{preview.length} items detected:</span>
                <ul className={styles.previewList}>
                  {preview.slice(0, 10).map((item, i) => (
                    <li key={i}>
                      <span className={styles.previewQty}>{item.quantity}&times;</span>
                      <span>{item.name}</span>
                    </li>
                  ))}
                  {preview.length > 10 && (
                    <li className={styles.more}>...and {preview.length - 10} more</li>
                  )}
                </ul>
              </div>
            )}

            <div className={styles.actions}>
              <button
                className="btn btn-primary"
                onClick={handleImport}
                disabled={preview.length === 0}
              >
                Import {preview.length} item{preview.length !== 1 ? 's' : ''}
              </button>
              <button className="btn btn-outline" onClick={handleRetry}>
                Try another image
              </button>
            </div>
          </>
        )}

        {phase === 'error' && (
          <div className={styles.errorState}>
            <span className={styles.errorIcon}>&#9888;&#65039;</span>
            <p className={styles.errorText}>{errorMsg}</p>
            <div className={styles.actions}>
              <button className="btn btn-primary" onClick={handleRetry}>Try again</button>
              <button className="btn btn-outline" onClick={onClose}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
