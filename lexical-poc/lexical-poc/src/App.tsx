import EditorWrapper from "./EditorWrapper";
import "./index.css";
import React, { useEffect, useRef, useState } from "react";

const gTranslateLink = (link: string): string => {
  let translateLink = "";
  for (const char of link) {
    switch (char) {
      case "-":
        translateLink += "--";
        break;
      case ".":
        translateLink += "-";
        break;
      default:
        translateLink += char;
    }
  }

  if (translateLink.at(-1) === "/")
    translateLink = translateLink.slice(0, translateLink.length - 1);

  return (
    translateLink +
    `.translate.goog/?_x_tr_sl=auto&_x_tr_tl=mni-Mtei&_x_tr_hl=en&_x_tr_pto=wapp`
  );
};

export default function App() {
  return (
    <>
      {/* <EditorWrapper /> */}
      Hello World ! <br />
      <a href={gTranslateLink(window.location.href)}>Link</a>
      <Apper />
    </>
  );
}

// Logic Gate sim, text justification

type NArray = Array<string | NArray>;

function runMemoryMeasurements() {
  const interval = -Math.log(Math.random()) * 5 * 60 * 1000;
  console.log(`Next measurement in ${Math.round(interval / 1000)} seconds.`);
  setTimeout(measureMemory, interval);
}

async function measureMemory() {
  const memorySample = await performance.measureUserAgentSpecificMemory();
  console.log(memorySample);
  // runMemoryMeasurements();
}

const txtParser = (obj: Record<string, unknown>): NArray => {
  const texts: NArray = [];

  for (const [key, val] of Object.entries(obj)) {
    if (key === "text" && typeof val === "string") {
      texts.push(val);
    } else if (typeof val === "object" && val !== null) {
      const textI = txtParser(val as Record<string, unknown>);
      if (textI.length !== 0) texts.push(textI);
    }
  }
  return texts;
};

const getText = (json: Record<string, unknown>): string[] => {
  const texts = txtParser(json);
  // Flatten texts
  return texts.flat(Infinity).filter((d) => d.trim().length > 0);
};

function Apper() {
  const [text, setText] = useState<NArray>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/data.json");
      const data = await res.json();
      setText(getText(data));
    })();
  }, []);

  // Perfomance measure
  // useEffect(() => {
  //   console.log(navigator.hardwareConcurrency, navigator.connection);
  //   if (crossOriginIsolated) {
  //     runMemoryMeasurements();
  //   } else {
  //     console.log(`not cross origin isolated`);
  //   }
  // }, []);

  useEffect(() => {
    if ("Summarizer" in self) {
      console.log("supp");
    } else {
      console.log("not");
    }
  }, []);

  useEffect(() => {
    // Test image replacement
    // console.log("Imgs:", document.querySelector('#section').images)
    (async () => {
      const d = await fetch(
        "https://fastly.picsum.photos/id/238/200/200.jpg?hmac=O4Jc6lqHVfaKVzLf8bWssNTbWzQoaRUC0TDXod9xDdM"
      );
      console.log(await d.blob());
    })();
  }, []);

  return (
    <div>
      {text.map((d, i) => (
        <li key={i}>{d}</li>
      ))}
      Core: {navigator.hardwareConcurrency} <br />
      Network Information: <br />
      <pre>
        {["downlink", "effectiveType", "rtt", "saveData"].map((d) => (
          <>
            {d}: {navigator.connection[d]}
            <br />
          </>
        ))}
      </pre>
      <h2 className="text-white">Images</h2>
      <div id="section">
        {Array.from({ length: 5 }).map((d, i) => (
          <img
            src="/landscape.jpg"
            alt={`landscape serial: ${i + 1}`}
            style={{ width: 300, margin: 8 }}
          />
        ))}
      </div>
      <div id="section2">
        {Array.from({ length: 15 }).map((_, i) => (
          <Picture
            key={i}
            src="/landscape.jpg"
            alt={`landscape serial: ${i + 1}`}
            style={{
              width: 300,
              minHeight: 200,
              margin: 8,
              border: "1px solid salmon",
            }}
          />
        ))}
      </div>
      <div id="section3">
        {Array.from({ length: 15 }).map((_, i) => (
          <Picture1
            key={i}
            src="/landscape.jpg"
            alt={`landscape serial: ${i + 1}`}
            style={{
              width: 300,
              minHeight: 200,
              margin: 8,
              border: "1px solid salmon",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export const Picture = ({
  src,
  alt = "caption not provided",
  style,
}: {
  src: string;
  alt: string;
  style: React.CSSProperties;
}) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [blbUrl, setBlbUrl] = useState<string | null>(null);

  const imgElmRef = useRef<HTMLImageElement | null>(null);

  const fetchImg = async () => {
    try {
      setLoading(true);
      const res = await fetch(src);
      await new Promise((res) => setTimeout(res, 10000));
      const imgBlob = await res.blob();
      setBlbUrl(URL.createObjectURL(imgBlob));
      // if (imgElmRef.current) {
      //   imgElmRef.current.src = URL.createObjectURL(imgBlob);
      // }
    } catch (err) {
      setError(true);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImg();
    return () => {
      if (blbUrl) URL.revokeObjectURL(blbUrl);
      //   if (imgElmRef && imgElmRef.current)
      //     URL.revokeObjectURL(imgElmRef.current.src);
    };
  }, []);

  return error ? (
    <img alt={alt} style={style} src="/vite.svg" />
  ) : !loading && blbUrl ? (
    <img alt={alt} style={style} ref={imgElmRef} src={blbUrl} />
  ) : (
    <img alt={alt} style={style} src="/vite.svg" />
  );
};

export const Picture1 = ({
  src,
  alt = "caption not provided",
  style,
}: {
  src: string;
  alt?: string;
  style?: React.CSSProperties;
}) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const imgElmRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let isCancelled = false;
    let currentBlobUrl: string | null = null;

    const fetchImg = async () => {
      setError(false);
      setLoading(true);

      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);

        const imgBlob = await res.blob();
        currentBlobUrl = URL.createObjectURL(imgBlob);

        if (!isCancelled) {
          setBlobUrl(currentBlobUrl);
        }
      } catch (err) {
        if (!isCancelled) setError(true);
        console.error("Image load error:", err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchImg();

    return () => {
      isCancelled = true;
      if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
    };
  }, [src]);

  if (error) {
    return <img alt={alt} style={style} src="/vite.svg" />;
  }

  if (loading || !blobUrl) {
    return <img alt={alt} style={style} src="/vite.svg" />;
  }

  return <img alt={alt} style={style} src={blobUrl} ref={imgElmRef} />;
};
