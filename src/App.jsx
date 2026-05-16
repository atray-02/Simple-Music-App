import { useEffect, useRef, useState } from "react";
import jsmediatags from "jsmediatags";

function App() {
  const songModules = import.meta.glob("./songs/*.mp3", {
    eager: true,
  });

  const songs = Object.entries(songModules).map(([path, module]) => {
    const songName = path.split("/").pop().replace(".mp3", "");

    return {
      name: songName,
      src: module.default,
      cover: null,
    };
  });

  const [currentSong, setCurrentSong] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [coverImage, setCoverImage] = useState("");
  const [volume, setVolume] = useState(1);
  const [showVolume, setShowVolume] = useState(false);

  const audioRef = useRef(new Audio(songs[0].src));

  async function loadCover(songSrc) {
    try {
      const response = await fetch(songSrc);
      const blob = await response.blob();

      jsmediatags.read(blob, {
        onSuccess: function (tag) {
          const picture = tag.tags.picture;

          if (picture) {
            let base64String = "";

            for (let i = 0; i < picture.data.length; i++) {
              base64String += String.fromCharCode(picture.data[i]);
            }

            const imageUrl = `data:${picture.format};base64,${window.btoa(base64String)}`;

            setCoverImage(imageUrl);
          } else {
            setCoverImage(
              "https://cdn-icons-png.flaticon.com/512/727/727245.png",
            );
          }
        },

        onError: function (error) {
          console.log(error);

          setCoverImage(
            "https://cdn-icons-png.flaticon.com/512/727/727245.png",
          );
        },
      });
    } catch (err) {
      console.log(err);

      setCoverImage("https://cdn-icons-png.flaticon.com/512/727/727245.png");
    }
  }

  function changeSong(index) {
    setCurrentSong(index);
    audioRef.current.src = songs[index].src;
    audioRef.current.play();
    setIsPlaying(true);
    loadCover(songs[index].src);
  }

  function togglePlay() {
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }

  function nextSong() {
    let next = currentSong + 1;
    if (next >= songs.length) {
      next = 0;
    }
    changeSong(next);
  }

  function prevSong() {
    let prev = currentSong - 1;
    if (prev < 0) {
      prev = songs.length - 1;
    }
    changeSong(prev);
  }

  function handleSeek(e) {
    audioRef.current.currentTime = e.target.value;
    setCurrentTime(e.target.value);
  }

  function formatTime(time) {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");
    return `${mins}:${secs}`;
  }

  useEffect(() => {
    loadCover(songs[0].src);
    const audio = audioRef.current;
    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration);
    };
    audio.addEventListener("timeupdate", updateTime);
    return () => {
      audio.removeEventListener("timeupdate", updateTime);
    };
  }, []);

  const buttonStyle = {
    padding: "10px 20px",
    border: "none",
    borderRadius: "10px",
    background: "#ff4d6d",
    color: "white",
    cursor: "pointer",
    fontSize: "16px",
  };

  function handleVolume(e) {
    const value = e.target.value;
    setVolume(value);
    audioRef.current.volume = value;
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#121212",
        color: "white",
        fontFamily: "Arial",
      }}
    >
      {/* LEFT SIDE */}

      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "40px",
        }}
      >
        <h1
          style={{
            fontSize: "90px",
            lineHeight: "0.9",
            letterSpacing: "3px",
            margin: 0,
          }}
        >
          THE <br />
          REAL <br />
          MUSIC
        </h1>
      </div>

      {/* RIGHT SIDE */}

      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            background: "#1e1e1e",
            padding: "30px",
            borderRadius: "20px",
            width: "350px",
            boxShadow: "0 0 20px rgba(0,0,0,0.4)",
          }}
        >
          <h1>Music Player</h1>

          {/* COVER IMAGE */}

          <img
            src={coverImage}
            alt="cover"
            width="250"
            height="250"
            style={{
              borderRadius: "20px",
              objectFit: "cover",
            }}
          />

          {/* SONG NAME */}

          <h2>
            {songs[currentSong].name.length > 25
              ? songs[currentSong].name.slice(0, 25) + "..."
              : songs[currentSong].name}
          </h2>

          {/* SEEK BAR */}

          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            style={{
              width: "100%",
              cursor: "pointer",
            }}
          />

          {/* TIME */}

          <div
            style={{
              marginTop: "10px",
              fontSize: "14px",
              color: "#ccc",
            }}
          >
            {formatTime(currentTime)}
            {" / "}
            {formatTime(duration)}
          </div>
          <br />

          {/* CONTROLS */}

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "15px",
            }}
          >
            <button onClick={prevSong} style={buttonStyle}>
              Prev
            </button>

            <button onClick={togglePlay} style={buttonStyle}>
              {isPlaying ? "Pause" : "Play"}
            </button>

            <button onClick={nextSong} style={buttonStyle}>
              Next
            </button>

            {/* VOLUME BUTTON */}

            <div
              onClick={() => setShowVolume(true)}
              // onMouseLeave={() => setShowVolume(true)}
              onBlur={() => setShowVolume(false)}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
              }}
            >
              {showVolume && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "60px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "#2a2a2a",
                    padding: "15px 10px",
                    borderRadius: "15px",
                    boxShadow: "0 0 10px rgba(0,0,0,0.5)",
                    zIndex: 10,
                  }}
                >
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolume}
                    style={{
                      writingMode: "vertical-lr",
                      direction: "rtl",
                      height: "120px",
                      cursor: "pointer",
                    }}
                  />
                </div>
              )}
              <button style={buttonStyle}>🔊</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
