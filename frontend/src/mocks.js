const createMockData = (count = 2) => {
    const statuses = ["healthy", "critical"]
    return Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        satelliteId: `SAT-${String(i + 1).padStart(3, "0")}`,
        timestamp: new Date(Date.UTC(2026, 11, 17, 10, i)).toISOString(),
        altitude: Number((550 - i * 1.4).toFixed(1)),
        velocity: Number((7.59 + i * 0.02).toFixed(2)),
        status: statuses[i % statuses.length],
    }))
}

let mockData = createMockData(23)

const fetchTelemetry = async ({
    page=1,
    pageSize=5,
    satelliteId="",
    status="all",
    sortBy="timestamp",
    sortDir="desc",
} = {}) => {
    // to simulate loading and error
    // await new Promise(resolve => setTimeout(resolve, 2000))
    // throw new Error("Simulated error")
    const satelliteIds = [...new Set(mockData.map(entry => entry.satelliteId))].sort()

    const filtered = mockData.filter(entry => {
        const matchesSatellite = satelliteId === "" || entry.satelliteId === satelliteId
        const matchesStatus = status === "all" || entry.status === status
        return matchesSatellite && matchesStatus
    })

    const sorted = [...filtered].sort((a, b) => {
        const av = a[sortBy]
        const bv = b[sortBy]
        if (av < bv) return sortDir === "asc" ? -1 : 1
        if (av > bv) return sortDir === "asc" ? 1 : -1
        return 0
    })

    const start = (page - 1) * pageSize
    const data = sorted.slice(start, start + pageSize)

    return { data, total: filtered.length, satelliteIds }
}

const addTelemetry = async (entry) => {
    // throw new Error("Simulated error")
    const nextId = mockData.length ? Math.max(...mockData.map(r => r.id)) + 1 : 1
    mockData = [...mockData, { ...entry, id: nextId }]
    return { ok: true }
}

const deleteTelemetry = async (id) => {
    // throw new Error("Simulated error")
    mockData = mockData.filter(entry => entry.id !== id)
    return { ok: true }
}

export { fetchTelemetry, addTelemetry, deleteTelemetry };
