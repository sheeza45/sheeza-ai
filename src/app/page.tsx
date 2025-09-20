"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FaMicrophone, FaDownload, FaChartBar, FaCloudSun, FaMusic, FaSearch, FaClock, FaImage } from "react-icons/fa";
import Tesseract from "tesseract.js";
import jsPDF from "jspdf";
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement } from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement);

export default function Home() {
  // ---------------- Voice Assistant ----------------
  const [listening, setListening] = useState(false);
  const [command, setCommand] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.lang = "en-US";
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setCommand(transcript);
        handleCommand(transcript.toLowerCase());
      };
    }
  }, []);

  const startListening = () => {
    setListening(true);
    recognitionRef.current?.start();
  };
  const stopListening = () => {
    setListening(false);
    recognitionRef.current?.stop();
  };

  const handleCommand = (cmd: string) => {
    if (cmd.includes("hello")) alert("Hello Sheeza! ✨");
    if (cmd.includes("joke")) alert("😂 Why don’t robots get tired? Because they recharge!");
    if (cmd.includes("time")) alert("⏰ " + new Date().toLocaleTimeString());
    if (cmd.includes("weather")) fetchWeather();
  };

  // ---------------- Notes + PDF ----------------
  const [notes, setNotes] = useState("");
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Notes by Sheeza:\n\n" + notes, 10, 10);
    doc.save("sheeza-notes.pdf");
  };

  // ---------------- OCR ----------------
  const [ocrResult, setOcrResult] = useState("");
  const handleImageUpload = async (e: any) => {
    const file = e.target.files[0];
    if (file) {
      const { data: { text } } = await Tesseract.recognize(file, "eng");
      setOcrResult(text);
    }
  };

  // ---------------- Chart ----------------
  const data = {
    labels: ["Notes", "Tasks", "Reminders"],
    datasets: [
      {
        label: "Sheeza’s Productivity",
        data: [12, 19, 7],
        backgroundColor: ["#9b5de5", "#f15bb5", "#00bbf9"],
      },
    ],
  };

  // ---------------- Weather ----------------
  const [weather, setWeather] = useState<any>(null);

  const fetchWeather = async () => {
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=31.5&longitude=74.3&current_weather=true`);
      const data = await res.json();
      setWeather(data.current_weather);
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- Music Player ----------------
  const songs = [
    { name: "Relax Beat", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
    { name: "Focus Music", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  ];
  const [currentSong, setCurrentSong] = useState(songs[0].url);

  // ---------------- AI Image Generator ----------------
  const [imageUrl, setImageUrl] = useState("");
  const generateImage = () => {
    const randomId = Math.floor(Math.random() * 1000);
    setImageUrl(`https://picsum.photos/500?random=${randomId}`);
  };

  // ---------------- Wikipedia Search ----------------
  const [searchTerm, setSearchTerm] = useState("");
  const [wikiResult, setWikiResult] = useState("");
  const searchWiki = async () => {
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${searchTerm}`);
      const data = await res.json();
      setWikiResult(data.extract || "No result found.");
    } catch {
      setWikiResult("Error fetching data.");
    }
  };

  // ---------------- Clock (Hydration Safe) ----------------
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-900 via-purple-700 to-black text-white p-6">
      {/* Header */}
      <motion.h1 initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-bold text-center mb-6">
        🌟 Created by Sheeza – Super AI Dashboard 🌟
      </motion.h1>

      {/* Clock */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8 flex flex-col sm:flex-row items-center gap-2">
        <FaClock className="text-2xl" />
        <span className="text-xl">
          {mounted && (
            <>
              {time.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} –{" "}
              {time.toLocaleTimeString()}
            </>
          )}
        </span>
      </div>

      {/* Voice Assistant */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><FaMicrophone /> Voice Assistant</h2>
        <p>Command: {command || "Say something..."}</p>
        <button onClick={listening ? stopListening : startListening} className="mt-4 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500">
          {listening ? "Stop Listening" : "Start Listening"}
        </button>
      </div>

      {/* Notes + PDF */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4">📝 Notes + PDF</h2>
        <textarea className="w-full p-3 rounded-lg text-black" placeholder="Write your notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button onClick={exportPDF} className="mt-4 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 flex items-center gap-2">
          <FaDownload /> Download PDF
        </button>
      </div>

      {/* OCR */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4">📷 OCR (Handwriting to Text)</h2>
        <input type="file" onChange={handleImageUpload} className="mb-4" />
        <p className="bg-black p-3 rounded">{ocrResult || "Upload image to extract text"}</p>
      </div>

      {/* Chart */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><FaChartBar /> Productivity Chart</h2>
        <Bar data={data} />
      </div>

      {/* Weather */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><FaCloudSun /> Weather</h2>
        <button onClick={fetchWeather} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500">Get Weather</button>
        {weather && <p className="mt-2">🌡 {weather.temperature}°C | 💨 {weather.windspeed} km/h</p>}
      </div>

      {/* Music Player */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><FaMusic /> Music Player</h2>
        <select onChange={(e) => setCurrentSong(e.target.value)} className="text-black p-2 rounded">
          {songs.map((s, i) => (
            <option key={i} value={s.url}>{s.name}</option>
          ))}
        </select>
        <audio controls src={currentSong} className="mt-4 w-full" />
      </div>

      {/* AI Image Generator */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><FaImage /> AI Image Generator</h2>
        <button onClick={generateImage} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500">Generate Image</button>
        {imageUrl && <img src={imageUrl} alt="AI" className="mt-4 rounded-xl shadow-lg" />}
      </div>

      {/* Wikipedia Search */}
      <div className="bg-purple-800 p-6 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><FaSearch /> Wikipedia Search</h2>
        <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search topic..." className="text-black p-2 rounded w-full" />
        <button onClick={searchWiki} className="mt-3 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500">Search</button>
        <p className="mt-4">{wikiResult}</p>
      </div>

      {/* Footer */}
      <footer className="text-center mt-12 text-purple-300">
        🌸 Made with ❤️ by Sheeza 🌸
      </footer>
    </div>
  );
}
