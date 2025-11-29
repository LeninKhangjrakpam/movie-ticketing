// import "assets/react"
import icon from "./assets/react.svg"
import vid from "./assets/testVid.mp4"

function App() {

  return (
    <div>
      <h1 className="text-red-400 text-3xl font-bold underline">Hello</h1>
      <video src="testVid.mp4"></video>
      <video src={vid} controls={true}></video>
      <img src={icon} alt="" />
    </div>
  )
}

export default App
