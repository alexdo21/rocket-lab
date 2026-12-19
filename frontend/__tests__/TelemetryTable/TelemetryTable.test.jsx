import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import TelemetryTable from "../../src/TelemetryTable/TelemetryTable"
import { fetchTelemetry, deleteTelemetry, addTelemetry } from "../../src/services"

vi.mock("../../src/services", () => ({
    fetchTelemetry: vi.fn(),
    deleteTelemetry: vi.fn(),
    addTelemetry: vi.fn(),
}))

const pageData = (overrides = {}) => ({
    data: [
        { id: 1, satelliteId: "SAT-001", timestamp: "2026-12-17T10:00:00Z", altitude: 550, velocity: 7.59, status: "healthy" },
        { id: 2, satelliteId: "SAT-002", timestamp: "2026-12-17T10:01:00Z", altitude: 548, velocity: 7.61, status: "critical" },
    ],
    total: 2,
    satelliteIds: ["SAT-001", "SAT-002"],
    ...overrides,
})

describe("TelemetryTable", () => {
    beforeEach(() => {
        vi.clearAllMocks()
        fetchTelemetry.mockResolvedValue(pageData())
    })

    it("shows loading state while fetch is pending", () => {
        fetchTelemetry.mockReturnValue(new Promise(() => {}))
        render(<TelemetryTable />)
        expect(screen.getByText("Loading")).toBeInTheDocument()
    })

    it("shows error state when fetch rejects", async () => {
        fetchTelemetry.mockRejectedValue(new Error("boom"))
        render(<TelemetryTable />)
        await waitFor(() => {
            expect(screen.getByText(/failed to load/i)).toBeInTheDocument()
        })
    })

    it("renders rows from the backend", async () => {
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        const table = screen.getByRole("table")
        expect(within(table).getByText("SAT-001")).toBeInTheDocument()
        expect(within(table).getByText("SAT-002")).toBeInTheDocument()
        expect(within(table).getByText("healthy")).toBeInTheDocument()
        expect(within(table).getByText("critical")).toBeInTheDocument()
    })

    it("calls fetchTelemetry with status filter when changed", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.selectOptions(screen.getByDisplayValue("All statuses"), "critical")

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({ status: "critical" }))
        })
    })

    it("calls fetchTelemetry with satelliteId filter when changed", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.selectOptions(screen.getByDisplayValue("All satellites"), "SAT-002")

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({ satelliteId: "SAT-002" }))
        })
    })

    it("resets filters when Reset filters is clicked", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.selectOptions(screen.getByDisplayValue("All statuses"), "critical")
        await user.click(screen.getByRole("button", { name: /Reset filters/i }))

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({
                status: "all",
                satelliteId: "",
            }))
        })
    })

    it("requests page 2 when pagination button is clicked", async () => {
        const user = userEvent.setup()
        fetchTelemetry.mockResolvedValue(pageData({ total: 12 }))
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.click(screen.getByRole("button", { name: "2" }))

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }))
        })
    })

    it("does not delete when confirm is cancelled", async () => {
        const user = userEvent.setup()
        vi.spyOn(window, "confirm").mockReturnValue(false)
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.click(screen.getAllByRole("button", { name: /delete/i })[0])

        expect(deleteTelemetry).not.toHaveBeenCalled()
    })

    it("deletes and refetches when confirm is accepted", async () => {
        const user = userEvent.setup()
        vi.spyOn(window, "confirm").mockReturnValue(true)
        deleteTelemetry.mockResolvedValue({ ok: true })
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")
        const callsBefore = fetchTelemetry.mock.calls.length

        await user.click(screen.getAllByRole("button", { name: /delete/i })[0])

        await waitFor(() => {
            expect(deleteTelemetry).toHaveBeenCalledWith(1)
            expect(fetchTelemetry.mock.calls.length).toBeGreaterThan(callsBefore)
        })
    })

    it("sorts by timestamp descending by default", async () => {
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({
            sortBy: "timestamp",
            sortDir: "desc",
        }))
    })

    it("toggles sort direction when timestamp header is clicked", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.click(screen.getByText(/^timestamp/i))

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({
                sortBy: "timestamp",
                sortDir: "asc",
            }))
        })
    })

    it("switches sortBy when altitude header is clicked", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.click(screen.getByText(/^altitude/i))

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({
                sortBy: "altitude",
                sortDir: "asc",
            }))
        })
    })

    it("opens the add form modal when the button is clicked", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.click(screen.getByRole("button", { name: /add new telemetry entry/i }))

        expect(screen.getByRole("heading", { name: /add new telemetry entry/i })).toBeInTheDocument()
    })

    it("closes the modal when the X button is clicked", async () => {
        const user = userEvent.setup()
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.click(screen.getByRole("button", { name: /add new telemetry entry/i }))
        await user.click(screen.getByRole("button", { name: /✕|close/i }))

        expect(screen.queryByRole("heading", { name: /add new telemetry entry/i })).not.toBeInTheDocument()
    })

    it("submits a new entry, resets filters, and refetches", async () => {
        const user = userEvent.setup()
        addTelemetry.mockResolvedValue({ ok: true })
        render(<TelemetryTable />)
        await screen.findAllByText("SAT-001")

        await user.selectOptions(screen.getByDisplayValue("All statuses"), "critical")
        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({ status: "critical" }))
        })

        await user.click(screen.getByRole("button", { name: /add new telemetry entry/i }))

        const modal = screen.getByRole("heading", { name: /add new telemetry entry/i }).closest(".telemetry__modal")

        await user.selectOptions(within(modal).getByLabelText(/satellite id/i), "SAT-001")
        await user.type(within(modal).getByLabelText(/timestamp/i), "2026-12-17T10:00")
        await user.type(within(modal).getByLabelText(/altitude/i), "550")
        await user.type(within(modal).getByLabelText(/velocity/i), "7.59")
        await user.selectOptions(within(modal).getByLabelText(/status/i), "healthy")
        await user.click(within(modal).getByRole("button", { name: "Add entry" }))

        await waitFor(() => {
            expect(addTelemetry).toHaveBeenCalledWith(expect.objectContaining({
                satelliteId: "SAT-001",
                altitude: 550,
                velocity: 7.59,
            }))
        })

        expect(screen.queryByRole("heading", { name: /add new telemetry entry/i })).not.toBeInTheDocument()

        await waitFor(() => {
            expect(fetchTelemetry).toHaveBeenLastCalledWith(expect.objectContaining({
                status: "all",
                satelliteId: "",
                page: 1,
            }))
        })
    })
})
