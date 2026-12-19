import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import TelemetryForm from "../../src/TelemetryForm/TelemetryForm"

const setup = (overrides = {}) => {
    const onAdd = vi.fn()
    const satelliteIds = overrides.satelliteIds ?? ["SAT-001", "SAT-002"]
    render(<TelemetryForm satelliteIds={satelliteIds} onAdd={onAdd} />)
    return { onAdd }
}

const fillValidForm = async (user) => {
    await user.selectOptions(screen.getByLabelText(/satellite id/i), "SAT-001")
    await user.type(screen.getByLabelText(/timestamp/i), "2026-12-17T10:00")
    await user.type(screen.getByLabelText(/altitude/i), "550")
    await user.type(screen.getByLabelText(/velocity/i), "7.59")
    await user.selectOptions(screen.getByLabelText(/status/i), "healthy")
}

describe("TelemetryForm", () => {
    it("shows required errors when submitted empty", async () => {
        const user = userEvent.setup()
        const { onAdd } = setup()

        await user.click(screen.getByRole("button", { name: /add entry/i }))

        expect(screen.getByText(/satellite id is required/i)).toBeInTheDocument()
        expect(screen.getByText(/timestamp is required/i)).toBeInTheDocument()
        expect(screen.getByText(/altitude must be/i)).toBeInTheDocument()
        expect(screen.getByText(/velocity must be/i)).toBeInTheDocument()
        expect(onAdd).not.toHaveBeenCalled()
    })

    it("rejects negative altitude and velocity", async () => {
        const user = userEvent.setup()
        const { onAdd } = setup()

        await user.selectOptions(screen.getByLabelText(/satellite id/i), "SAT-001")
        await user.type(screen.getByLabelText(/timestamp/i), "2026-12-17T10:00")
        await user.type(screen.getByLabelText(/altitude/i), "-5")
        await user.type(screen.getByLabelText(/velocity/i), "-1")
        await user.click(screen.getByRole("button", { name: /add entry/i }))

        expect(screen.getByText(/altitude must be/i)).toBeInTheDocument()
        expect(screen.getByText(/velocity must be/i)).toBeInTheDocument()
        expect(onAdd).not.toHaveBeenCalled()
    })

    it("submits valid data with numeric altitude and velocity", async () => {
        const user = userEvent.setup()
        const { onAdd } = setup()

        await fillValidForm(user)
        await user.click(screen.getByRole("button", { name: /add entry/i }))

        expect(onAdd).toHaveBeenCalledTimes(1)
        expect(onAdd).toHaveBeenCalledWith({
            satelliteId: "SAT-001",
            timestamp: "2026-12-17T10:00:00Z",
            altitude: 550,
            velocity: 7.59,
            status: "healthy",
        })
    })

    it("resets the form after a successful submit", async () => {
        const user = userEvent.setup()
        const { onAdd } = setup()

        await fillValidForm(user)
        await user.click(screen.getByRole("button", { name: /add entry/i }))

        expect(onAdd).toHaveBeenCalledTimes(1)
        expect(screen.getByLabelText(/satellite id/i)).toHaveValue("")
        expect(screen.getByLabelText(/timestamp/i)).toHaveValue("")
        expect(screen.getByLabelText(/altitude/i)).toHaveValue(null)
        expect(screen.getByLabelText(/velocity/i)).toHaveValue(null)
    })

    it("lets the user type a custom satellite ID and go back to the list", async () => {
        const user = userEvent.setup()
        setup()

        await user.selectOptions(screen.getByLabelText(/satellite id/i), "__new__")

        const customInput = screen.getByPlaceholderText(/new satellite id/i)
        expect(customInput).toBeInTheDocument()

        await user.type(customInput, "SAT-999")
        expect(customInput).toHaveValue("SAT-999")

        await user.click(screen.getByRole("button", { name: /back to satellite list/i }))

        expect(screen.getByLabelText(/satellite id/i).tagName).toBe("SELECT")
    })
})
