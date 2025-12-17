import './App.css'
import { useEffect, useState,useRef } from 'react'
function App() {
  const [message,setMessage]=useState(["hi"]);
  const wsRef = useRef<WebSocket | null>(null);
  useEffect(()=>{
    const ws=new WebSocket("ws://localhost:8080");
       ws.onmessage=(event)=>{
          setMessage((m)=>[...m,event.data]);
       }
       wsRef.current=ws;
  },[])
  return (
    <div className='h-screen  w-screen flex-col bg-black'>
      <div className='border-white h-[95vh] text-white w-[80%] '>
        {message.map((msg,idx)=><div key={idx}>{msg}</div>)}
      </div>
      <input type="text" className='bg-green-300'/>
      <button className='bg-red-300'>Send</button>
    </div>
  )
}

export default App
