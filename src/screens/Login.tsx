import { signInWithPopup, GoogleAuthProvider, getAdditionalUserInfo } from "firebase/auth"
import { auth, db } from "../firebase"
import { doc, setDoc } from "firebase/firestore";

const google = new GoogleAuthProvider();
google.setCustomParameters({
    prompt: 'select_account',
})

export const LoginScreen = () => {

    return (
        <div>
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
                        })
                        .catch(error => {
                            console.log(error);
                        });
                }}
            >Google</button>
        </div>
    )
}
