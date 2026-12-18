import TelemetryTable from "./TelemetryTable/TelemetryTable"
import "./App.css"

const App = () => {
  return (
    <div className="dashboard">
        <h1 className="dashboard__title">Rocket Lab - Satellite Mission Control</h1>
        <TelemetryTable />
    </div>
  )
};

export default App;
