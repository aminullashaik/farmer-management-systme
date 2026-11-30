import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { useAuth } from "../context/authcontext";

export const AccessDenied: React.FC = () => {
  const { role } = useAuth();

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 space-y-5">
      <div className="w-20 h-20 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
        <ShieldAlert className="w-10 h-10" />
      </div>

      <div className="space-y-2 max-w-md">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-red-400 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
          HTTP Error 403
        </span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight pt-2">
          Access Restricted
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          You do not have administrative permissions to view this resource. Your account role ({role || "Technician"}) is restricted to authorized field operations.
        </p>
      </div>

      <div className="pt-2">
        <Link to="/enrollments">
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 px-6 py-2.5 rounded-xl">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Authorized Portal</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default AccessDenied;
