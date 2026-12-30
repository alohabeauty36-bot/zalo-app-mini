import { useState } from "react";
import { TopicArt } from "./topics";

/** Ảnh bìa. Bài không có ảnh, hoặc ảnh trên Drive không tải được, thì vẽ hình của mục. */
export function Cover({ image, topic }: { image: string; topic: string }) {
  const [broken, setBroken] = useState("");
  return (
    <span className="cover" data-topic={topic}>
      {image && broken !== image ? <img src={image} alt="" loading="lazy" decoding="async" onError={() => setBroken(image)} /> : <TopicArt topic={topic} />}
    </span>
  );
}
