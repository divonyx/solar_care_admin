import { BrowserRouter } from 'react-router-dom';
import './App.css';
import { LanguageProvider } from './i18n/LanguageContext';
import AppRouter from './components/Router/AppRouter';

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;