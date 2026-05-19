import { useContext } from "react";
import { UserContext } from "../components/UserContext";
import { useNavigate } from "react-router";

export const HomeScreen = () => {

    const userContext = useContext(UserContext);
    const navigate = useNavigate();

    return (
        <>
            <div>
                {userContext?.user?.displayName}
            </div>
            {userContext?.teams.length > 0 &&
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        width: 'max-content',
                        gap: 10,
                    }}
                >
                    <button
                        onClick={() => {
                            navigate('/newteam');
                        }}
                    >Új csapat létrehozása</button>
                    {userContext?.teams?.sort((a, b) => a.name.localeCompare(b.name)).map((team, index) => (
                        <div
                            key={index}
                            className="card"
                            onClick={() => {
                                navigate(`/team?id=${team.id}`, { state: { team: team } })
                            }}
                        >{team.name}</div>
                    ))}
                </div>
            }
        </>
    );
}
