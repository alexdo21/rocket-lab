import { API_BASE } from "./config.js"

const fetchTelemetry = async ({
    page=1,
    pageSize=5,
    satelliteId="",
    status="all",
    sortBy="timestamp",
    sortDir="desc",
} = {}) => {
    const params = new URLSearchParams({ page, pageSize, sortBy, sortDir })
    if (satelliteId) params.set("satelliteId", satelliteId)
    if (status !== "all") params.set("status", status)

    const res = await fetch(`${API_BASE}/telemetry?${params}`)
    if (!res.ok) throw new Error("fetch failed")

    const { data, total, satelliteIds } = await res.json()
    return { data, total, satelliteIds }
};

const addTelemetry = async (entry) => {
    const res = await fetch(`${API_BASE}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error?.join?.(", ") ?? `Request failed: ${res.status}`)
    }

    const { data } = await res.json()
    return data
};

const deleteTelemetry = async (id) => {
    const res = await fetch(`${API_BASE}/telemetry/${id}`, {
        method: "DELETE",
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error?.[0] ?? `Request failed: ${res.status}`)
    }

    // 200 with {"data": true}
    const { data } = await res.json()
    return data
};

export { fetchTelemetry, addTelemetry, deleteTelemetry };
