import './App.css';
import {Login} from "./pages/Login/Login";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Summary } from "./pages/Summary/Summary"
import { LoginManager } from './components/LoginManager/LoginManager';



function App() {
  return (
    <LoginManager>
    <BrowserRouter>
    <Routes>      
      <Route path="/" element={<Login />} />
      <Route path="/summary" element={<Summary />} />
    </Routes>    
    </BrowserRouter>
    </LoginManager> 

  )
 
}

export default App;
