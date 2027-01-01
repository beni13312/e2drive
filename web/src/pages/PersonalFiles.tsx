import Files from "../components/Files.tsx";
import {useState, useEffect} from "react";
import Loading from "../components/Loading.tsx";
import Header from "../components/Header.tsx";
import FilesSidebar from "../components/FilesSidebar.tsx";
import FilesTrash from "../components/FilesTrash.tsx";
import {useLocation} from "react-router-dom";
import {getProfileData, type ProfileData} from "../core/coreFunctions.ts";

interface Props{
    onLogOut: () => void,
    encryptionKey: Uint8Array
}

function PersonalFiles({onLogOut, encryptionKey}:Props){
    const location = useLocation();

    const isStoragePlace = location.pathname.startsWith("/storage");
    const isTrashPlace = location.pathname.startsWith("/trash");

    const [isLoaded, setIsLoaded] = useState(false);
    const [profileName, setProfileName] = useState("");
    const [isAdmin, setIsAdmin] = useState(false);
    const [storageQuota, setstorageQuota] = useState<number>(0);

    const handleProfileData = async ()=>{
        const result:ProfileData = await getProfileData();
        if (result){
            setProfileName(result.name);
            setIsAdmin(result.isAdmin);
            setstorageQuota(result.quota);
        }
    }
    useEffect(() => {
        const profile = async ()=>{
            await handleProfileData();
        }
        profile();
    }, []);




    return (
        <>
            {
                !isLoaded && <Loading />
            }
            <div className={`dashboard ${isLoaded ? "flex" : "hidden"} h-dvh flex-col overflow-hidden`}>
                    <Header onLogOut={onLogOut} profileName={profileName} isAdmin={isAdmin} />
                    <main className="main w-full min-h-0 flex-1 mb-10">
                        <FilesSidebar storageQuota={storageQuota}/>
                        { isStoragePlace && (
                           <Files
                               encryptionKey={encryptionKey}
                               onReady={()=> setIsLoaded(true)}
                           />
                        )}
                        {
                            isTrashPlace &&  <FilesTrash encryptionKey={encryptionKey} onReady={()=> setIsLoaded(true)} />
                        }

                    </main>

            </div>
        </>
    )
}
export default PersonalFiles;