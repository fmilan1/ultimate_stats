import { useContext, useEffect, useState } from "react";
import { UserContext } from "../components/UserContext";
import { useNavigate } from "react-router";
import { uid } from "uid";
import { deleteDoc, doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { signOut } from "firebase/auth";

export const HomeScreen = () => {

    const userContext = useContext(UserContext);
    const navigate = useNavigate();

    const [addNnewTeam, setAddNemTeam] = useState(false);
    const [newTeamName, setNewTeamName] = useState('');

    useEffect(() => {
        sessionStorage.clear();
    }, []);

    return (
        <div
            className="maincontainer"
        >
            <div className="user-card">
                <div>
                    {userContext?.user?.displayName}
                </div>
                <div className="icon"
                    onClick={() => {
                        signOut(auth);
                    }}
                >
                    <FontAwesomeIcon
                        icon={faRightFromBracket}
                    />
                </div>
            </div>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: 'max-content',
                    gap: 10,
                }}
            >
                <div
                    className="row"
                >
                    <h1>Csapatok</h1>
                    <button
                        onClick={() => setAddNemTeam(!addNnewTeam)}
                    >{!addNnewTeam ? 'Új csapat létrehozása' : 'Mégsem'}</button>
                </div>
                {addNnewTeam &&
                    <form
                        className="row"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const teamUID = uid();
                            setDoc(doc(db, 'teams', teamUID), {
                                id: teamUID,
                                name: newTeamName,
                                owner: userContext?.user?.uid,
                                members: [userContext?.user?.uid],
                            });
                        }}
                    >
                        <input
                            placeholder="Csapatnév"
                            value={newTeamName}
                            onChange={(e) => setNewTeamName(e.target.value)}
                        />
                        <button type="submit">Létrehozás</button>
                    </form>
                }
                {userContext?.teams?.sort((a, b) => a.name.localeCompare(b.name)).map((team, index) => (
                    <div
                        key={index}
                        className={`card ${addNnewTeam ? 'delete' : ''}`}
                        onClick={() => {
                            if (!addNnewTeam) {
                                navigate(`/team?id=${team.id}`, { state: { team: team } })
                            }
                            else {
                                deleteDoc(doc(db, 'teams', team.id));
                            }
                        }}
                    >{team.name}</div>
                ))}
            </div >
        </div>
    );
}
