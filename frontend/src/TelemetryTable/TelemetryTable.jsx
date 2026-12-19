import { useState, useEffect } from "react"
import TelemetryForm from "../TelemetryForm/TelemetryForm.jsx"
import { fetchTelemetry, addTelemetry, deleteTelemetry } from "../services.js" 
import "./TelemetryTable.css"

const TelemetryTable = () => {
    const [telemetryData, setTelemetryData] = useState([])
    const [total, setTotal] = useState(0)
    const [satelliteIds, setSatelliteIds] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [refreshKey, setRefreshKey] = useState(0)

    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const [satelliteFilter, setSatelliteFilter] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [sortBy, setSortBy] = useState("timestamp")
    const [sortDir, setSortDir] = useState("desc")

    const [showForm, setShowForm] = useState(false)

    // use the filter, sort, page state to inform refetching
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
            setError("load")
        }).finally(() => {
            setLoading(false)
        })
    }, [page, pageSize, satelliteFilter, statusFilter, sortBy, sortDir, refreshKey])

    useEffect(() => {
        setPage(1)
    }, [satelliteFilter, statusFilter, pageSize])
    
    const handleAdd = async (entry) => {
        try {
            await addTelemetry(entry)
            setShowForm(false)
            setSatelliteFilter("")
            setStatusFilter("all")
            setSortBy("timestamp")
            setSortDir("desc")
            setPage(1)
            setPageSize(5)
            setRefreshKey(k => k + 1)
        } catch (err) {
            setError("add")
            setShowForm(false)
        }
    }

    const handleDelete = async (id) => {
        try {
            await deleteTelemetry(id)
            // Refetch the current page. If this was the last row on the last page,
            // the backend returns fewer rows and it may need to step back a page.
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
            setError("delete")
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
          timeZone: "UTC",
        })
    };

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
                    <option value="healthy">Healthy</option>
                    <option value="critical">Critical</option>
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
                <button className="btn btn--ghost" onClick={reset}>
                    Reset filters
                </button>
                <button className="btn btn--primary" onClick={() => setShowForm(true)}>
                    Add new telemetry entry
                </button>
            </div>
            <div className="telemetry__table-wrap">
                {loading ? (
                    <div className="telemetry__state">
                        <span className="telemetry__spinner" />
                        <span>Loading</span>
                    </div>
                ) : error ? (
                    <div className="telemetry__state telemetry__state--error">
                        <span>Failed to {error} telemetry. Try again.</span>
                        <button className="btn btn--ghost" onClick={() => setRefreshKey(k => k + 1)}>
                            Retry
                        </button>
                    </div>
                ) : (
                    <table className="telemetry__table">
                        <thead>
                            <tr>
                                <th>
                                    Satellite ID
                                </th>
                                <th onClick={() => toggleSort("timestamp")} className="telemetry__th--sortable">
                                    Timestamp (UTC){sortIndicator("timestamp")}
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
                                        <button className="btn btn--danger" onClick={() => {if (window.confirm("Delete this row?")) handleDelete(t.id)}}>Delete</button>
                                    </td>
                                </tr>
                            )))}
                        </tbody>
                    </table>
                )}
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
            {showForm && (
                <div className="telemetry__modal-backdrop" onClick={() => setShowForm(false)}>
                    <div className="telemetry__modal" onClick={e => e.stopPropagation()}>
                        <div className="telemetry__modal-header">
                            <h2>Add new telemetry entry</h2>
                            <button className="telemetry__modal-close" onClick={() => setShowForm(false)}>
                                ✕
                            </button>
                        </div>
                        <TelemetryForm satelliteIds={satelliteIds} onAdd={handleAdd} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default TelemetryTable;
