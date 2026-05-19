import { doc, DocumentReference, setDoc } from "firebase/firestore";
import { useContext, useState } from "react"
import { db } from "../firebase";
import { UserContext } from "../components/UserContext";
import { uid } from "uid";

export const NewScreen = () => {
    const userContext = useContext(UserContext);

    const [newName, setNewName] = useState('');

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                if (userContext?.user?.uid) {
                    const newUUID = uid();
                    const newTeamDoc = doc(db, 'users', userContext?.user?.uid, 'teams', newUUID);
                    setDoc(newTeamDoc, {
                        id: newUUID,
                        name: newName,
                    })
                }
            }}
        >
            <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
            />
        </form>
    )
}
