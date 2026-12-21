'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Img from './Img';
import { mediaUrl } from '@/lib/constants';

export default function Gallery({ images, name }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(null); // hover zoom origin
  const [full, setFull] = useState(false);
  const [big, setBig] = useState(false);
  const dialog = useRef(null);
  useEffect(() => { if (full) dialog.current?.showModal(); }, [full]);
  const image = images[i] || images[0];

  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto sm:flex-col">
          {images.map((m, k) => (
            <button key={m.key} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} aria-current={k === i} className={`w-16 shrink-0 overflow-hidden rounded-sm border-2 ${k === i ? 'border-gold' : 'border-transparent'}`}>
              <Img image={m} alt="" sizes="64px" className="aspect-[3/4] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <button type="button" onClick={() => setFull(true)} onPointerMove={move} onPointerLeave={() => setZoom(null)} aria-label="Open full-screen zoom"
        className="relative flex-1 cursor-zoom-in overflow-hidden rounded-md bg-sand">
        {image && <Img image={image} alt={name} priority sizes="(max-width: 1024px) 100vw, 600px" className="aspect-[3/4] w-full object-contain" />}
        {zoom && image && <span className="absolute inset-0 bg-sand bg-no-repeat" style={{ backgroundImage: `url(${mediaUrl(image, 1200)})`, backgroundSize: '250%', backgroundPosition: zoom }} />}
      </button>
      {full && (
        <dialog ref={dialog} onClose={() => { setFull(false); setBig(false); }} aria-label={`${name} zoom`} className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0">
          <button onClick={() => dialog.current.close()} className="fixed right-4 top-4 z-10 rounded-full bg-white p-2 text-ink" aria-label="Close zoom"><Icon name="close" /></button>
          <div className="h-full overflow-auto">
            <img src={mediaUrl(image, 1200)} alt={name} onClick={() => setBig(!big)} className={big ? 'w-[220%] max-w-none cursor-zoom-out sm:w-[140%]' : 'size-full cursor-zoom-in object-contain'} />
          </div>
        </dialog>
      )}
    </div>
  );
}
