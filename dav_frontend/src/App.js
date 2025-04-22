import React from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/layout";
import { Home } from "./pages/home";
import { About } from "./pages/about";
import { Contact } from "./pages/contact";
import StatisticsDashboard from "./pages/statistics";

function App() {
  return (
    <Layout>
      <StatisticsDashboard/>
      <Routes>
        
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/statistics" element={<StatisticsDashboard/>}/>
      </Routes>
    </Layout>
  );
}

export default App; 