import { useRef, useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import CsvUploadDialogV2_1, { CellDataV2_1 } from "./components/csv-upload-dialog-v2-1";
import { Transform } from "./utils";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }



  const lcRef = useRef<HTMLDivElement>(null);
  const [lcSize, setLcSize] = useState({ w: 0, h: 0 });
  const [lcTransform, setLcTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
  const [pointsData, setPointsData] = useState<CellDataV2_1[]>([]);
  const [groupList, setGroupList] = useState<string[]>([]); // patient groups for subset selector


  const [lcSubset, setLcSubset] = useState<string | null>(null);
  const [pointsDataSubset, setPointsDataSubset] = useState<CellDataV2_1[]>([]);
  const [selectionMask, setSelectionMask] = useState<Float32Array | null>(null);
  const [lcDotSize, setLcDotSize] = useState(2);





  const handleLoad = (data: CellDataV2_1[]) => {
    console.log("Data", data);
    setPointsData(data);
    const patients = Array.from(new Set(data.map(d => d.SampleId)));
    setGroupList(patients);
    setLcSubset(patients[0]);
  };

  return (
    <div style={{ width: "100vw", height: "100vh", position: "absolute", left: 0, top: 0 }}>
      {pointsData.length === 0 && <CsvUploadDialogV2_1 onLoad={handleLoad} />}

    </div>
  )

  /*return (
    <main className="container">
      <h1>Welcome to Tauri + React</h1>

      <div className="row">
        <a href="https://vite.dev" target="_blank">
          <img src="/vite.svg" className="logo vite" alt="Vite logo" />
        </a>
        <a href="https://tauri.app" target="_blank">
          <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <p>Click on the Tauri, Vite, and React logos to learn more.</p>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          greet();
        }}
      >
        <input
          id="greet-input"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button type="submit">Greet</button>
      </form>
      <p>{greetMsg}</p>
    </main>
  );*/
}

export default App;
