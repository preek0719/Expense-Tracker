import './App.css';
import {User} from "./pages/User/User";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Summary } from "./pages/Summary/Summary"
import { LoginManager } from './components/LoginManager/LoginManager';
import {Header} from "./components/Header/Header"
import {Graph} from "./components/Graph/Graph"


function App() {
  return (
    <LoginManager>
    <BrowserRouter>
    <Header />
    <Routes>      
      <Route path="/" element={<User />} />
      <Route path="/budget" element={<Summary />} />
      <Route path="/summary" element={<Graph />} />
    </Routes>    
    </BrowserRouter>
    </LoginManager> 

  )
 
}

export default App;
