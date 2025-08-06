import './App.css';
import React, { useEffect, useState } from 'react';
import {Login} from "./pages/Login/Login";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { TestHomePage } from './pages/TestHomePage';
import { LoginManager } from './pages/LoginManager/LoginManager';


function App() {
  return (
    <LoginManager>
    <BrowserRouter>
    <Routes>
      
<Route path="/" element={<Login />} />
        <Route path="/testhome" element={<TestHomePage />} />

    </Routes>
    
    </BrowserRouter>
    </LoginManager>
    

  )
  
// interface WeatherForecast {
//   date: string;
//   temperatureC: number;
//   temperatureF: number;
//   summary: string;
// }

//   const [data, setData] = useState<WeatherForecast[]>([]);

//   useEffect(() => {
//     fetch('http://localhost:5152/weatherforecast'
// , {
//   method: 'GET',
//   headers: {
//     'Cache-Control': 'no-cache'
//   }
// })
//       .then((response) => response.json())
//       .then((data) => setData(data))
//       .catch((error) => console.error('Error fetching data:', error));
//   }, []);
  
//   return (
//     <div className="App">
//        <div>
//       <h1>Data from ASP.NET API</h1>
//       <ul>
//         {data.map((item, index) => (
          

//           <li key={index}>
//             <strong>Date:</strong> {new Date(item.date).toLocaleDateString()}<br />
//             <strong>Temp (C):</strong> {item.temperatureC}°C<br />
//             <strong>Temp (F):</strong> {item.temperatureF}°F<br />
//             <strong>Summary:</strong> {item.summary}
//           </li>

//         ))}
//       </ul>
//     </div>
//      </div>
//   );
}

export default App;
