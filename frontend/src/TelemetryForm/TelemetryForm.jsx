import { useState } from "react"
import "./TelemetryForm.css"

const TelemetryForm = ({ satelliteIds, onAdd }) => {
    const [form, setForm] = useState({
        satelliteId: "",
        timestamp: "",
        altitude: "",
        velocity: "",
        status: "",
    })
    const [customId, setCustomId] = useState(false)
    const [errors, setErrors] = useState({})

    const validate = () => {
        const validationErrors = {}
        if (!form.satelliteId.trim()) validationErrors.satelliteId = "Satellite ID is required"
        if (!form.timestamp) validationErrors.timestamp = "Timestamp is required"
        else if (isNaN(Date.parse(form.timestamp))) validationErrors.timestamp = "Invalid ISO 8601 timestamp"
        if (form.altitude === "" || isNaN(Number(form.altitude)) || Number(form.altitude) < 0) validationErrors.altitude = "Altitude must be a number >= 0.0"
        if (form.velocity === "" || isNaN(Number(form.velocity)) || Number(form.velocity) < 0) validationErrors.velocity = "Velocity must be a number >= 0.0"
        if (!["healthy", "critical"].includes(form.status)) validationErrors.status = "Status must be healthy or critical"
        return validationErrors
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        if (name === "satelliteId" && value === "__new__") {
            setCustomId(true)
            setForm(prev => ({ ...prev, satelliteId: "" }))
            return
        }
        setForm(prev => ({ ...prev, [name]: value }))
        setErrors(prev => ({ ...prev, [name]: undefined }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const validationErrors = validate()
        setErrors(validationErrors)
        if (Object.keys(validationErrors).length > 0) return
        await onAdd({
            ...form,
            timestamp: form.timestamp + ":00Z",
            altitude: Number(form.altitude),
            velocity: Number(form.velocity),
        })
        setForm({ satelliteId: "", timestamp: "", altitude: "", velocity: "", status: "" })
        setCustomId(false)
        setErrors({})
    }

    return (
        <form className="telemetry-form" onSubmit={handleSubmit}>
            <label className="telemetry-form__label">
                Satellite ID
                {errors.satelliteId && <span className="telemetry-form__error">{errors.satelliteId}</span>}
                {customId ? (
                    <div className="telemetry-form__input-group">
                        <input
                            className={`telemetry-form__input telemetry-form__input--with-action ${errors.satelliteId ? "telemetry-form__input--error" : ""}`}
                            name="satelliteId"
                            placeholder="New satellite ID"
                            value={form.satelliteId}
                            onChange={handleChange}
                        />
                        <button
                            type="button"
                            className="telemetry-form__input-action"
                            onClick={() => {
                                setCustomId(false)
                                setForm(prev => ({ ...prev, satelliteId: "" }))
                            }}
                            aria-label="Back to satellite list"
                            title="Back to list"
                        >
                            ✕
                        </button>
                    </div>
                ) : (
                    <select
                        className={`telemetry-form__select ${errors.satelliteId ? "telemetry-form__input--error" : ""}`}
                        name="satelliteId"
                        value={form.satelliteId}
                        onChange={handleChange}
                    >
                        <option value="">Select satellite</option>
                        {satelliteIds.map(id => (
                            <option key={id} value={id}>{id}</option>
                    ))}
                    <option value="__new__">Add new satellite ID</option>
                </select>
            )}
            </label>

            <label className="telemetry-form__label">
                Timestamp (UTC)
                {errors.timestamp && <span className="telemetry-form__error">{errors.timestamp}</span>}
                <input
                    className={`telemetry-form__input ${errors.timestamp ? "telemetry-form__input--error" : ""}`}
                    name="timestamp"
                    type="datetime-local"
                    value={form.timestamp}
                    onChange={handleChange}
                />
            </label>

            <label className="telemetry-form__label">
                Altitude (km)
                {errors.altitude && <span className="telemetry-form__error">{errors.altitude}</span>}
                <input
                    className={`telemetry-form__input ${errors.altitude ? "telemetry-form__input--error" : ""}`}
                    name="altitude"
                    type="number"
                    step="1"
                    placeholder="Altitude"
                    value={form.altitude}
                    onChange={handleChange}
                />
            </label>

            <label className="telemetry-form__label">
                Velocity (km/s)
                {errors.velocity && <span className="telemetry-form__error">{errors.velocity}</span>}
                <input
                    className={`telemetry-form__input ${errors.velocity ? "telemetry-form__input--error" : ""}`}
                    name="velocity"
                    type="number"
                    step="1"
                    placeholder="Velocity"
                    value={form.velocity}
                    onChange={handleChange}
                />
            </label>

            <label className="telemetry-form__label">
                Status
                {errors.status && <span className="telemetry-form__error">{errors.status}</span>}
                <select
                    className={`telemetry-form__select ${errors.status ? "telemetry-form__input--error" : ""}`}
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                >
                    <option value="">Select status</option>
                    <option value="healthy">Healthy</option>
                    <option value="critical">Critical</option>
                </select>
            </label>

            <button className="btn btn--primary telemetry-form__submit" type="submit">Add entry</button>
        </form>
    );
};

export default TelemetryForm;
