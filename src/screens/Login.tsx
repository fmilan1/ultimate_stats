import { signInWithPopup, GoogleAuthProvider, getAdditionalUserInfo } from "firebase/auth"
import { auth, db } from "../firebase"
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router";
import { useContext, useEffect } from "react";
import { UserContext } from "../components/UserContext";

const google = new GoogleAuthProvider();
google.setCustomParameters({
    prompt: 'select_account',
});

export const LoginScreen = () => {

    const navigate = useNavigate();
    const userContext = useContext(UserContext);

    useEffect(() => {
        if (userContext?.user) navigate('/');
    }, []);

    return (
        <div className="maincontainer login-container">
            <h1>Ultimate Stats</h1>
            <h2>Bejelentkezés</h2>
            <button
                onClick={() => {
                    signInWithPopup(auth, google)
                        .then(result => {
                            const additionalInfo = getAdditionalUserInfo(result);
                            const userDoc = doc(db, 'users', result.user.uid);
                            if (additionalInfo?.isNewUser) {
                                setDoc(userDoc, {
                                    id: result.user.uid,
                                    email: result.user.email,
                                });
                            }
                            navigate('/');
                        })
                        .catch(error => {
                            console.log(error);
                        });
                }}
            >Google</button>
        </div>
    )
}
