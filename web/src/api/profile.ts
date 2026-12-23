import {api} from "./api.ts";

export async function getProfile() {
    return await api.get(`/api/profile`, {

    }).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}
