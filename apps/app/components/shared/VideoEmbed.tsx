import { IframeHTMLAttributes, useEffect, useRef } from "react";

interface PropsI extends IframeHTMLAttributes<HTMLIFrameElement> {
  src: string;
  className?: string;
  isStop?: boolean;
}

const VideoEmbed = ({ src, className = "", isStop = false, ...rest }: PropsI) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isStop) {
      const tempSrc = iframeRef.current?.src;
      iframeRef.current?.setAttribute("src", String(tempSrc));
    }
  }, [isStop]);

  return (
    <div className={`relative overflow-hidden rounded-lg border-2 border-white/20 ${ className }`}>
      <iframe
        src={src}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title="Embedded youtube"
        className="left-0 top-0 aspect-video h-full w-full"
        ref={iframeRef}
        {...rest}
      />
    </div>
  );
};

export default VideoEmbed;
