document.addEventListener("DOMContentLoaded", async () => {

    const userMobile=sessionStorage.getItem("UserMobile");
    console.log(userMobile);

    try {

        const response= await fetch(`/user/getUser/${encodeURIComponent(userMobile)}`,
        {
            method: "GET"
        });

        if(!response.ok){
            console.log(response.status);
        }

        const data=await response.json();

        // console.log(data);
        // console.log(data.name);
        sessionStorage.setItem("olddata",JSON.stringify(data));
        
        document.getElementById("User-Name").textContent = data.name;
        document.getElementById("User-Fullname").value = data.name || "";
        document.getElementById("Phone-Number").value = data.mobileNumber || "";
        document.getElementById("Email").value = data.email || "";
        document.getElementById("gender").value = data.gender || "select";


    }catch (error){

        console.log(error);
        alert(error);
    }

    

});

function saveData(){
    const name = document.getElementById("User-Fullname").value.trim();
    const phone =document.getElementById("Phone-Number").value.trim();
    const Email =document.getElementById("Email").value.trim();
    const gender=document.getElementById("gender").value.trim();
    const currentPassword=document.getElementById("current-password").value.trim();
    const newPassword=document.getElementById("new-password").value.trim();
    const ConfirmPassword=document.getElementById("confirm-password").value.trim();
    const oldData=JSON.parse(sessionStorage.getItem("olddata"));

    console.log(oldData);

    const oldMobile= oldData.mobileNumber;
    const oldName=oldData.name;
    const oldEmail= oldData.email;
    const oldGender= oldData.gender;

    const requestObject={
        name : name,
        mobileNumber: phone,
        email: Email,
        gender: gender,
        oldpassword: currentPassword,
        newpassword: newPassword,
        oldMobileNumber: oldMobile,
        oldName:oldName,
        oldEmail: oldEmail,
        oldGender: oldGender
        
    }

    console.log(requestObject);

    if(newPassword == ConfirmPassword || (newPassword==null && ConfirmPassword==null)){
         StoreInDB(requestObject);
    }else{
        alert("New password and confirm password should be same");
    }



}

async function StoreInDB(requestObject) {
    try{
        const response = await fetch(`/user/updateprofile`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(requestObject)
                }
            );


        if(!response.ok){
            console.log(response.status);
        }
        alert("Profile updated successfully");

    }catch(error){
            console.log(error);
            alert(error);
    }

}