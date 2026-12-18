import TelemetryTable from "./TelemetryTable/TelemetryTable"
import "./App.css"

const App = () => {
  return (
    <div className="dashboard">
        <h1 className="dashboard__title">
            <span className="dashboard__title-main">Satellite <span>Mission Control</span></span>
            <span className="dashboard__byline">by Rocket Lab</span>
        </h1>
        <TelemetryTable />
    </div>
  )
};

export default App;
