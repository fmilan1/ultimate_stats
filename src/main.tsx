import './index.css'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { UserProvider } from './components/UserContext';
import { LoginScreen } from './screens/Login';
import { HomeScreen } from './screens/Home';
import { TeamScreen } from './screens/Team';
import { StatScreen } from './screens/Stat';
import { PlayerScreen } from './screens/Player';
import { LiveScreen } from './screens/Live';
import { ProtectedRoute } from './components/ProtectedRoute';

createRoot(document.getElementById('root')!).render(
    <UserProvider>
        <BrowserRouter>
            <Routes>
                <Route path='/login' Component={LoginScreen} />
                <Route path='/live' Component={LiveScreen} />

                <Route element={<ProtectedRoute />}>
                    <Route index path='/' Component={HomeScreen} />
                    <Route path='/team' Component={TeamScreen} />
                    <Route path='/stat' Component={StatScreen} />
                    <Route path='/player' Component={PlayerScreen} />
                </Route>
            </Routes>
        </BrowserRouter>
    </UserProvider>
);
