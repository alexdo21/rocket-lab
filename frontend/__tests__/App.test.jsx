import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import App from "../src/App"

vi.mock("../src/services", () => ({
    fetchTelemetry: vi.fn().mockResolvedValue({ data: [], total: 0, satelliteIds: [] }),
    deleteTelemetry: vi.fn(),
    addTelemetry: vi.fn(),
}))

describe("App", () => {
    it("renders the dashboard title", () => {
        render(<App />)
        expect(screen.getByRole("heading", { name: /satellite mission control/i })).toBeInTheDocument()
    })
})
