"use client";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import React from "react";
import { toast } from "react-toastify";
import Image from "next/image";
import { EyeOff, LockKeyhole } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { PassWord } from "./PassWord";
import Link from "next/link";
import { AuthToggle } from "./AuthToggle";
import { Checkbox } from "./Checkbox";
import LegalModal, { LEGAL_CLOSE_CLASSNAME } from "./LegalModal";
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from "@/content/legal";

interface SignInUpProps {
  isSignInExternal?:boolean,
}

const SignInUp:React.FC<SignInUpProps> = ({
  isSignInExternal
}) => {
  const router = useRouter();
  // Pas de redirection automatique ici : le modal peut s'ouvrir sur n'importe quelle page publique.
  const { user, isAuthenticated, isLoading, role } = useAuth({ redirectOnUnauthenticated: false });
  
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState<string>("");
  const [confirmPassword, setConfirmPassword] = React.useState<string>("");
  const cPassWRef = React.useRef<HTMLInputElement>(null);  
  const [userName, setUserName] = React.useState<string>("");
  const uNRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(false);
  const [isSignIn, setIsSingIn] = React.useState<boolean>(isSignInExternal ?? true);
  const [acceptTerms, setAcceptTerms] = React.useState(false);
  const emailRef = React.useRef<HTMLInputElement | null>(null);
  const passWRef = React.useRef<HTMLInputElement | null>(null);

  const emailRegex= /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)([A-Za-z0-9_+\-])@([A-Za-z0-9][\w-]*\.)+[A-Za-z]{2,}$/;
    
  const validateEmail = (email: string): boolean => {
    return emailRegex.test(email)
  }
  
  const resetBorder = (ref: React.RefObject<HTMLInputElement | null>) => {
    ref.current?.classList.remove('border-red-400')
    ref.current?.classList.add("border-krono-navy-700")
  }
  
  const setErrorBorder = (ref: React.RefObject<HTMLInputElement | null>) => {
    ref.current?.classList.remove("border-krono-navy-700")
    ref.current?.classList.add('border-red-500')
  }

  const handleClick = () => {
    setConfirmPassword("");
    setPassword("");
    setUserName("");
    setEmail("");
    setAcceptTerms(false);
  };

  const handleSignInSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      toast.error("Veuillez entrer une adresse email valide.");
      setErrorBorder(emailRef);
      return;
    }

    if (password.length < 8 || !password) {
      toast.error(`Le mot de passe doit contenir au moins 8 caractères.\nChiffres, lettres et caractères spéciaux compris pour plus de sécurité.`);
      setErrorBorder(passWRef);
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Connexion à votre compte...");

    try {
      // On utilise le provider "credentials" défini dans authConfig pour envoyer les infos de connexion (email, password) à NextAuth. 
      // Le provider va ensuite vérifier ces infos (ex: en consultant la DB) et retourner une réponse indiquant si la connexion est réussie ou non.
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.update(loadingToast,{
          render:"Email ou mot de passe incorrect.",
          type:"error",
          autoClose:3000,
          isLoading:false,
          closeButton:true
        });
        return;
      }

      toast.update(loadingToast,{
        render:"Connexion réussie.",
        type:"success",
        autoClose:3000,
        isLoading:false,
        closeButton:true
      });
      handleClick();
      router.replace("/dashboard");
      router.refresh();
      
    } catch (err: unknown) {
      toast.update(loadingToast,{
        render:"Une erreur est survenue lors de la connexion. Veuillez réessayer.",
        type:"error",
        autoClose:3000,
        isLoading:false,
        closeButton:true
      });
      console.error("Login error:", err instanceof Error ? err.message : err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
      
    const formData = {
      // Restaurant
      user_name: '',
      email: "",
      password: "",
    };

    formData.user_name = userName;
    formData.email = email;
    formData.password = password;

    // 1. Nom d'utilisateur
    if (formData.user_name.trim().length < 2) {
      setErrorBorder(uNRef);
      toast.error("Le nom d'utilisateur est requis (min 2 caractères)");
      return;
    }

    // 3. Email (OBLIGATOIRE)
    if (!validateEmail(formData.email)) {
      setErrorBorder(emailRef);
      toast.error('Veuillez renseigner une adresse email valide');
      return;
    }

    // 7. Mot de passe
    if (password.length < 8) {
      setErrorBorder(passWRef);
      setErrorBorder(cPassWRef);
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    // 8. Confirmation mot de passe
    if (password !== confirmPassword) {
      setErrorBorder(cPassWRef);
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    // 9. Acceptation des CGU et de la politique de confidentialité
    if (!acceptTerms) {
      toast.error("Vous devez accepter les conditions d'utilisation et la politique de confidentialité.")
      return
    }
   
    setLoading(true);
    const loadingToast = toast.loading("Création de votre compte...");

    try {         
      
      // 1. Créer le compte
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, acceptTerms: true }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.update(loadingToast,{
          render: data.error || "Erreur lors de l'inscription",
          type:"error",
          autoClose:4000,
          isLoading:false,
          closeButton:true
        });
        return;
      }

      // 2. Connecter automatiquement

      // SignIn est une fonction de NextAuth qui permet de connecter un utilisateur. 
      // Ici, on utilise le provider "credentials" pour envoyer les infos de connexion (email, password) à NextAuth. 
      // Le provider va ensuite vérifier ces infos (ex:  n consultant la DB) en utilisant la logique définie dans authConfig, et retourner une réponse indiquant si la connexion est réussie ou non.
      
      const signInResult = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (signInResult?.error) {
        toast.update(loadingToast,{
          render:"Compte créé, veuillez vous connecter manuellement",
          type:"warning",
          autoClose:3000,
          isLoading:false,
          closeButton:true
        });

        return
      }

      // 3. Rediriger vers dashboard
      toast.update(loadingToast,{
        render:"Inscription réussie !",
        type:"success",
        autoClose:3000,
        isLoading:false,
        closeButton:true
      });
      handleClick();
      router.replace('/dashboard');
      router.refresh();

    } catch (err: unknown) {
      toast.update(loadingToast,{
        render: err instanceof Error ? err.message : "Erreur lors de l'inscription",
        type:"error",
        autoClose:4000,
        isLoading:false,
        closeButton:true
      });

    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    if (!isLoading && isAuthenticated && role === 'krono_user') {
      router.replace('/dashboard');
    };
  }, [isAuthenticated, isLoading, role, router]);

  return (
    <div className=" relative slide-top w-[60vw] max-md:w-[90vw] h-[85vh] max-md:min-[485px]:h-[70vh] flex flex-col justify-start items-center gap-3 text-[18px] text-krono-navy-800/80 font-dm_sans p-3 maxmd:p-4 bg-krono-gray-200/70 backdrop-blur-sm rounded-2xl overflow-hidden max-md:overflow-y-auto max-md:snap-y max-md:snap-mandatory transition-all duration-300 ease-in-out isolate ">
      <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1px,transparent_1px)] bg-size-[50px_50px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-10"/>
      
      {/* <div className=" relative isolate toggle-auth max-md:w-full flex1 w-fit flex justify-between items-center gap-3 p-2 text-[18px] text-krono-white/90 font-bricolage_grotesque bg-gray-100/90 shadow-xl shadow-black/12 hover:shadow-black/15 rounded-full mb5 ">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsSingIn(true);
            handleClick();            
          }}
          className={` w34 min-w-0 flex-1 p-1 text-center text-nowrap ${isSignIn ? "  " : " text-krono-navy-800/90 bg-krono-gray-200/80 hover:border-current/80 "} font-medium rounded-full border-[1.3px] border-transparent cursor-pointer z-10 button transition-all duration-250 ease `}
          disabled={loading}
          style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
        >
          Se connecter
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsSingIn(false);
            handleClick();
          }}
          className={` w34 min-w-0 flex-1 p-1 text-center ${isSignIn ? "text-krono-navy-800/90 bg-krono-gray-200/80 hover:border-current/80 " : "  "} font-medium rounded-full border-[1.3px] border-transparent cursor-pointer z-10 button transition-all duration-250 ease `}
          disabled={loading}
          style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
        >
          S'inscrire
        </button>

        <div className={` absolute top-1/2 -translate-y-1/2 left-2 h-3/4 w34 w-[calc((100%-1.75rem)/2)] ${isSignIn ? " translate-x-0 " : " translate-x-[calc(100%+0.75rem)] "} bg-krono-navy-700/85 rounded-full -z-10 transition-all duration-300 ease-cubic-bezier `} />
      </div> */}
      <AuthToggle
        containerClassName={" relative isolate toggle-auth max-[485px]:w-full flex w-fit h-fit justify-between items-center gap-3 p-2 text-[18px] text-krono-white/90 font-bricolage_grotesque bg-gray-100/90 shadow-xl shadow-black/12 hover:shadow-black/15 rounded-full mb5 z-10 "}
        isSignIn={isSignIn}
        setIsSingIn={setIsSingIn}
        handleClick={handleClick}
        loading={loading}
        labelclassName={" min-w-0 p-1 px-2 text-center text-nowrap font-medium rounded-full border-[1.3px] border-transparent cursor-pointer z-10 button transition-all duration-250 ease "}
        isSignInClassName={"text-krono-navy-800/90 bg-krono-gray-200/80 hover:border-current/80"}
        isSignUpClassName={""}
        labelLeft="Se connecter"
        labelRight="S'inscrire"
        className=" h-3/4 bg-krono-navy-700/85 rounded-full -z-10 transition-all duration-300 ease-cubic-bezier "
      />
      
      {isSignIn === true && (
        <div className=" slide-into-right w-[30rem] h-full max-md:w-full flex flex-col justify-start items-center gap-4 p-3 font-dm_sans rounded-2xl bg-gray-100/85 shadow-[-1px_0px_26px_-5px,inset_2px_-2px_2px_rgba(0,0,0,0.1),inset_-2px_-1px_2px_rgba(0,0,0,0.1)] shadow-krono-navy-800/70 z-10 ">
              
          {/* <div className="w-full flex justify-center items-center gap-4 text-[26px] font-bricolage_grotesque uppercase ">
            <div className="w-10 h-10 bg-krono-amber-400/30 rounded-xl" />
            
            <div className=" font-medium ">
              Connexion
            </div>
          </div> */}

          <form
            onSubmit={(e) => {
              handleSignInSubmit(e);
            }}
            className=" flex-1 w-full relative grid grid-cols-1 gap-3 "
          >
            <label htmlFor="Email" className="flex flex-col bg-krono-gray-200/55 p-2 rounded-xl " >
              <div className=" flex flex-row text-[15px] text-current/80 font-normal">
                Email<p className=" text-red-400 font-bold">&nbsp; *</p>
              </div>
              <input
                type="email"
                name="email"
                id="Email"
                ref={emailRef}
                required
                placeholder="ex: uer@domaine.com"
                className=' text-[16px] focus:border-krono-navy-700/90 focus:outline-0 border-[1.8px] border-krono-navy-700/25 p-1.5 rounded-xl '
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value.trim());
                }}
                onFocus={() => {
                  resetBorder(emailRef);
                }}
                disabled={loading}
                style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
              />
            </label>

            <PassWord
              label="Mot de passe"
              placeholder="••••••••"
              required
              externalRef={passWRef}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => {
                resetBorder(passWRef);
              }}
              loading={loading}
              labelClassName={`w-full bg-krono-gray-200/55 p-2 rounded-xl `}
              legendClassName={` justify-start items-center gap-2 pl-1 mb-0.5 text-[15px] text-current/80 font-normal `}
              className={` w-full focus:border-krono-navy-700/90 focus:outline-0 text-[16px] text-current border-[1.8px] border-krono-navy-700/25 p-1.5 pr-9 rounded-xl `}
              hideBntClassName={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center text-current/60 hover:text-current transition-colors disabled:pointer-events-none disabled:opacity-40 cursor-pointer`}
            />

            <div className="flex flex-row items-center justify-center ">
              <button
                type="submit"
                className=" w-3/5 uppercase text-[16px] tracking-wider font-medium p-2 mt2 rounded-xl bg-slate-500/90 hover:text-krono-white/90 cursor-pointer transition-all duration-230 ease-linear button "
                disabled={loading}
                style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
              >
                Se connecter
              </button>
            </div>
          </form>

          <div className="w-full flex flex-col items-center justify-center gap-3 text-center mt4 ">
            <Link
              href={"/forgot-password"}
              className=" flex flex-row items-center justify-center gap-1 text-[16px] text-center text-krono-navy-700 font-medium underline underline-offset-3 cursor-pointer active:translate-y-0.5 transition-all duration-250 ease "
            >
              <LockKeyhole size={18} strokeWidth={1.5} /> <div>Mot de passe oublier?</div>
            </Link>
          </div>
        </div>
      )}

      {isSignIn === false && (
        <div className=' slide-left w[30rem] h-full max-md: w-full flex flex-col justify-start items-center gap-4 p-3 font-dm_sans rounded-2xl bg-gray-100/85 shadow-[-1px_0px_26px_-5px,inset_2px_-2px_2px_rgba(0,0,0,0.1),inset_-2px_-1px_2px_rgba(0,0,0,0.1)] shadow-krono-navy-800/70 z-10 '>
          
          {/* <div className=" w-full flex justify-center items-center gap-4 text-[26px] font-bricolage_grotesque uppercase ">
            <div className="w-10 h-10 bg-krono-amber-400/30 rounded-xl" />
            
            <div className=" font-medium ">
              inscription
            </div>
          </div> */}

          <form 
            onSubmit={(e)=>{handleSignUpSubmit(e)}} 
            className=' relative flex-1 h-full w-full grid grid-cols-2 max-[485px]:grid-cols-1 gap-3 ' 
          >
            <label 
              htmlFor="userName"
              className=' min-[485px]col-span-2 flex flex-col bg-krono-gray-200/55 p-2 rounded-xl'>
              <div className=' flex flex-row text-[15px] text-current/80 '>Nom d'utilisateur</div>
              <input                               
                type="text" 
                name="userName" 
                id='userName'
                ref={uNRef}
                placeholder='ex: Thomas52, tito'
                required
                className='focus:border-krono-navy-700/90 focus:outline-0 border-[1.8px] border-krono-navy-700/25 p-1.5 rounded-xl '
                value={userName}
                onChange={(e)=>{setUserName(e.target.value)}}
                onFocus={()=>{resetBorder(uNRef)}}
                disabled={loading}
                style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
              />
            </label>
            
            <label 
              htmlFor="Email"
              className=' min-[485px]col-span-2 flex flex-col bg-krono-gray-200/55 p-2 rounded-xl'>
              <div className=' flex flex-row text-[15px] text-current/80 font-normal'>Email<p className=' text-red-400 font-bold'>&nbsp; *</p></div>
              <input 
                type="email" 
                name="email" 
                id='Email'
                ref={emailRef}
                required
                placeholder='ex: uer@domaine.com'
                className=' text-[16px] focus:border-krono-navy-700/90 focus:outline-0 border-[1.8px] border-krono-navy-700/25 p-1.5 rounded-xl '
                value={email}
                onChange={(e)=>{setEmail(e.target.value.trim()) }}
                onFocus={()=>{resetBorder(emailRef)}}
                disabled={loading}
                style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
              />
            </label>

            <PassWord
              label="Mot de passe"
              placeholder="••••••••"
              required
              externalRef={passWRef}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => {
                resetBorder(passWRef)
              }}
              loading={loading}
              labelClassName={`w-full bg-krono-gray-200/55 p-2 rounded-xl `}
              legendClassName={` justify-start items-center gap-2 pl-1 mb-0.5 text-[15px] text-current/80 font-normal `}
              className={` w-full focus:border-krono-navy-700/90 focus:outline-0 text-[16px] border-[1.8px] border-krono-navy-700/25 p-1.5 pr-9 rounded-xl `}
              hideBntClassName={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center text-current/60 hover:text-current transition-colors disabled:pointer-events-none disabled:opacity-40 cursor-pointer`}
            />

            <PassWord
              label="Confirmer-le"
              placeholder="••••••••"
              required
              externalRef={cPassWRef}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onFocus={() => {
                resetBorder(cPassWRef);
              }}
              loading={loading}
              labelClassName={`w-full bg-krono-gray-200/55 p-2 rounded-xl `}
              legendClassName={` justify-start items-center gap-2 pl-1 mb-0.5 text-[15px] text-krono-navy-700/80 font-normal `}
              className={` w-full focus:border-krono-navy-700/90 focus:outline-0 text-[16px] text-krono-navy-700 border-[1.8px] border-krono-navy-700/25 p-1.5 pr-9 rounded-xl `}
              hideBntClassName={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center text-current/60 hover:text-current transition-colors disabled:pointer-events-none disabled:opacity-40 cursor-pointer`}
            />

            <div className=' min-[485px]:col-span-2 col-start-1 flex flex-col gap-1.5 p-2 rounded-xl bg-krono-gray-200/55 ' >
              <div className=' flex flex-row items-start gap-2 text-[14px] leading-snug text-krono-navy-700/85 ' >
                <span className=' mt-0.5 ' >
                  <Checkbox
                    check={acceptTerms}
                    onCheck={setAcceptTerms}
                    checkedClassName="bg-krono-navy-700 border-krono-navy-700"
                    unCheckClassName="bg-transparent border-krono-navy-700/40"
                  />
                </span>
                <span>
                  J&apos;accepte les{" "}
                  <LegalModal
                    document={TERMS_DOCUMENT}
                    closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                    buttonContent={<span className=' underline underline-offset-2 font-medium cursor-pointer '>conditions générales d&apos;utilisation</span>}
                  />{" "}
                  et la{" "}
                  <LegalModal
                    document={PRIVACY_DOCUMENT}
                    closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                    buttonContent={<span className=' underline underline-offset-2 font-medium cursor-pointer '>politique de confidentialité</span>}
                  />.
                </span>
              </div>
            </div>

            <div className=' min-[485px]:col-span-2 col-start-1 flex flex-row items-center justify-center pb-4 ' >
              <button type="submit" 
                className=' w-3/5 uppercase font-medium p-2 mt-4 text-[16px] text-krono-white/90 tracking-wider rounded-xl bg-slate-500/85 hover:bg-slate-500 cursor-pointer transition-all duration-230 ease-linear button ' 
                disabled={loading}
                style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
              >
                S'inscrire
              </button>
            </div>              
          </form>
        </div>
      )}      
  </div>
  );
}
export default SignInUp