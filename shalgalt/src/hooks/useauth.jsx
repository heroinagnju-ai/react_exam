import { useContext } from "react";
import { AuthContext } from "../app/authcontext";

export const useAuth = () => useContext(AuthContext);
