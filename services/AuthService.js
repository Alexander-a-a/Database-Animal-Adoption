class AuthService {
    constructor(db) {
        this.User = db.User;
        this.Role = db.Role;
    }



    buildSessionUser(userInstance) {
        if (!userInstance) return null;
            const id = userInstance.id;
            const username = userInstance.username;
            const role = (userInstance.Role?.name || userInstance.role || '').toLowerCase();
            return { id, username, role };
        
    }


    
   
}

module.exports = AuthService;