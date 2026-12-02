/** Three gold rings spinning on different axes around a symbol. */
export default function Gyroscope({ children }) {
  return (
    <div className="gyro" aria-hidden="true">
      <div className="gyro-ring gyro-ring--a" />
      <div className="gyro-ring gyro-ring--b" />
      <div className="gyro-ring gyro-ring--c" />
      <div className="gyro-core">{children}</div>
    </div>
  )
}
