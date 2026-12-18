import { useState, useEffect } from "react"
import TelemetryForm from "../TelemetryForm/TelemetryForm.jsx"
import { fetchTelemetry, deleteTelemetry } from "../utils.js" 
import "./TelemetryTable.css"

const TelemetryTable = () => {
    const [telemetryData, setTelemetryData] = useState([])
    const [total, setTotal] = useState(0)
    const [satelliteIds, setSatelliteIds] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const [satelliteFilter, setSatelliteFilter] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [sortBy, setSortBy] = useState("timestamp")
    const [sortDir, setSortDir] = useState("desc")

    useEffect(() => {
        setLoading(true)
        setError(null)

        fetchTelemetry({
            page,
            pageSize,
            satelliteId: satelliteFilter,
            status: statusFilter,
            sortBy,
            sortDir,
        }).then(res => {
            setTelemetryData(res.data)
            setTotal(res.total)
            setSatelliteIds(res.satelliteIds)
        }).catch(err => {
            setError(err.message)
        }).finally(() => {
            setLoading(false)
        })
    }, [page, pageSize, satelliteFilter, statusFilter, sortBy, sortDir])

    useEffect(() => {
        setPage(1)
    }, [satelliteFilter, statusFilter, pageSize])
    
    const handleAdd = (entry) => {
        setTelemetryData(prev => [
            ...prev,
            { ...entry, id: prev.length ? Math.max(...prev.map(r => r.id)) + 1 : 1 },  
        ])
    };

    const handleDelete = async (id) => {
        try {
            await deleteTelemetry(id)
            // Refetch the current page. If this was the last row on the last page,
            // the backend returns fewer rows and we may need to step back a page.
            const res = await fetchTelemetry({
                page,
                pageSize,
                satelliteId: satelliteFilter,
                status: statusFilter,
                sortBy,
                sortDir,
            })
            if (res.data.length === 0 && page > 1) {
                setPage(page - 1)
            } else {
                setTelemetryData(res.data)
                setTotal(res.total)
            }
        } catch (err) {
            setError(err.message)
        }
    };

    const reset = () => {
        setSatelliteFilter("")
        setStatusFilter("all")
        setPageSize(5)
    };

    const toggleSort = (column) => {
        if (sortBy === column) {
            setSortDir(d => (d === "asc" ? "desc" : "asc"))
        } else {
            setSortBy(column)
            setSortDir("asc")
        }
    }

    const sortIndicator = (column) => {
        if (sortBy !== column) return ""
        return sortDir === "asc" ? " ▲" : " ▼"
    }

    const formatTimestamp = (dateStr) => {
        return new Date(dateStr).toLocaleString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
    };

    if (loading) return <p>Loading...</p>
    if (error) return <p>Error: {error}</p>

    return (
        <div className="telemetry">
            <div className="telemetry__toolbar">
                <select
                    className="telemetry__filter"
                    value={satelliteFilter}
                    onChange={e => setSatelliteFilter(e.target.value)}
                >
                    <option value="">All satellites</option>
                    {satelliteIds.map(id => (
                        <option key={id} value={id}>{id}</option>
                    ))}
                </select>
                <select
                    className="telemetry__filter"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="all">All statuses</option>
                    <option value="active">healthy</option>
                    <option value="critical">critical</option>
                </select>
                <select
                    className="telemetry__filter"
                    value={pageSize}
                    onChange={e => setPageSize(Number(e.target.value))}
                >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                </select>
                <button className="telemetry__clear" onClick={reset}>
                    Reset 
                </button>
            </div>
            <div className="telemetry__table-wrap">
                <table className="telemetry__table">
                    <thead>
                        <tr>
                            <th>
                                Satellite ID
                            </th>
                            <th onClick={() => toggleSort("timestamp")} className="telemetry__th--sortable">
                                Timestamp{sortIndicator("timestamp")}
                            </th>
                            <th onClick={() => toggleSort("altitude")} className="telemetry__th--sortable">
                                Altitude (km){sortIndicator("altitude")}
                            </th>
                            <th onClick={() => toggleSort("velocity")} className="telemetry__th--sortable">
                                Velocity (km/s){sortIndicator("velocity")}
                            </th>
                            <th>
                                Health Status
                            </th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {telemetryData.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="telemetry__empty">No matching rows</td>
                            </tr>
                        ) :
                        (telemetryData.map(t => (
                            <tr key={t.id}>
                                <td>{t.satelliteId}</td>
                                <td>{formatTimestamp(t.timestamp)}</td>
                                <td>{t.altitude}</td>
                                <td>{t.velocity}</td>
                                <td>
                                    <span className={`telemetry__badge telemetry__badge--${t.status}`}>
                                        {t.status}
                                    </span>
                                </td>
                                <td>
                                    <button className="telemetry__delete" onClick={() => {if (window.confirm("Delete this row?")) handleDelete(t.id)}}>x</button>
                                </td>
                            </tr>
                        )))}
                    </tbody>
                </table>
            </div>
            <div className="telemetry__pagination">
                <button className="telemetry__page-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>
                    Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button
                        key={n}
                        className={`telemetry__page-btn ${n === page ? "telemetry__page-btn--active" : ""}`}
                        onClick={() => setPage(n)}
                    >
                        {n}
                    </button>
                ))}
                <button className="telemetry__page-btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
                    Next
                </button>
            </div>
            <TelemetryForm satelliteIds={satelliteIds} onAdd={handleAdd}/>
        </div>
    );
};

export default TelemetryTable;
