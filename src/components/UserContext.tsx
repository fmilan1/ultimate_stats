import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { LoginScreen } from "../screens/Login";
import { LoadingScreen } from "../screens/Loading";

export interface Team {
    name: string,
    id: string,
}

interface UserContextType {
    user: User | null,
    loading: boolean,
    teams: Team[],
}

export const UserContext = createContext<UserContextType | null>(null);

export const UserProvider = (props: { children?: any }) => {

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [teams, setTeams] = useState([]);


    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, async authenticatedUser => {
            setUser(authenticatedUser);
            if (!authenticatedUser) {
                setLoading(false);
                return;
            }
            setLoading(false);

            const unsubscribeTeams = onSnapshot(collection(db, 'users', authenticatedUser?.uid ?? '', 'teams'), snapshot => {
                setTeams(snapshot.docs.map(d => ({ id: d.id, name: d.get('name') })))
            });

            return () => {
                unsubscribeTeams();
            }
        });


        return () => {
            unsubscribeAuth();
        }

    }, []);

    if (loading) return <LoadingScreen />
    if (!loading && !user) return <LoginScreen />

    return (
        <UserContext.Provider value={{
            user,
            loading,
            teams,
        }}>
            {props.children}
        </UserContext.Provider>
    )
}
