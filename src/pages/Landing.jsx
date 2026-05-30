import { Link } from "react-router-dom";
import { Compass, ArrowRight, Target, MessageSquare, BookOpen, CheckCircle, Eye, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

const PROBLEMS = [
  "L'un comprend mais n'ose pas parler.",
  "L'un parle volontiers mais reste très imprécis.",
  "L'un bloque surtout sur les consignes.",
  "L'un manque de vocabulaire utile.",
  "L'un a surtout peur de faire des erreurs.",
  "L'un a un objectif très concret : école, travail, intégration, conversation.",
];

const OUTPUTS = [
  { icon: Target, label: "Objectif réel", desc: "Ce que l'apprenant veut vraiment accomplir, pas seulement 'progresser en français'." },
  { icon: Eye, label: "Blocages visibles", desc: "Ce qui freine réellement : confiance, vocabulaire, consignes, production orale." },
  { icon: MessageSquare, label: "Motivation et sujets utiles", desc: "Les thèmes qui engagent, les situations réelles qui comptent." },
  { icon: Layers, label: "Rapport à l'oral", desc: "Comment l'apprenant se comporte face à la prise de parole." },
  { icon: BookOpen, label: "Méthode recommandée", desc: "Ce que le professeur doit privilégier, et ce qu'il doit éviter." },
  { icon: CheckCircle, label: "Première séance conseillée", desc: "Par où commencer concrètement, dès la première heure." },
];

const STEPS = [
  { num: "01", title: "Le professeur crée une session.", desc: "Il renseigne le profil de l'apprenant et choisit les parties à compléter." },
  { num: "02", title: "L'apprenant ou le parent répond.", desc: "Un parcours adapté, envoyé par lien. Pas un examen. Une conversation structurée." },
  { num: "03", title: "Le professeur complète son observation.", desc: "Il ajoute son regard professionnel : confiance, autonomie, erreurs visibles." },
  { num: "04", title: "FLE Compass génère une synthèse pédagogique.", desc: "Profil, priorités, méthode recommandée, première séance conseillée." },
  { num: "05", title: "Le professeur sait comment commencer.", desc: "Une fiche actionnable. Pas un rapport générique. Une méthode pour cette personne." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center justify-between px-6 md:px-12 py-4 max-w-6xl mx-auto">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-primary" />
            <span className="font-serif font-semibold text-lg tracking-tight">FLE Compass</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/dashboard"><Button variant="ghost" size="sm">Tableau de bord</Button></Link>
            <Link to="/diagnostics/new"><Button size="sm">Créer une session</Button></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-12 pt-20 pb-24 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card text-xs text-muted-foreground mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Outil de découverte pédagogique FLE
        </div>
        <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
          Comprendre l'apprenant<br />
          <span className="text-primary">avant de l'enseigner.</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          FLE Compass aide les professeurs, tuteurs et écoles à transformer les réponses d'un apprenant ou d'un parent en méthode d'enseignement claire, adaptée et actionnable.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/diagnostics/new">
            <Button size="lg" className="gap-2 px-8">
              Créer une session <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="outline" size="lg" className="px-8">Voir un exemple de synthèse</Button>
          </Link>
        </div>
      </section>

      {/* Problème */}
      <section className="px-6 md:px-12 py-20 bg-secondary/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-2xl md:text-3xl font-bold">
              Deux apprenants débutants peuvent avoir besoin<br className="hidden md:block" />
              de deux méthodes totalement différentes.
            </h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              FLE Compass identifie ces différences et prépare une méthode adaptée à chacun.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PROBLEMS.map((p, i) => (
              <div key={i} className="bg-card border border-border rounded-xl px-5 py-4 flex items-start gap-3">
                <span className="text-primary font-bold shrink-0 mt-0.5">—</span>
                <p className="text-sm leading-relaxed">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promesse */}
      <section className="px-6 md:px-12 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-serif text-2xl md:text-3xl font-bold">Pas seulement un profil. Une méthode pour commencer.</h2>
          <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
            La synthèse pédagogique que reçoit le professeur couvre six dimensions essentielles.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OUTPUTS.map(({ icon: Icon, label, desc }, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6">
              <div className="h-9 w-9 rounded-lg bg-primary/8 flex items-center justify-center mb-4">
                <Icon className="h-4.5 w-4.5 text-primary" />
              </div>
              <p className="font-semibold text-sm mb-1">{label}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Fonctionnement */}
      <section className="px-6 md:px-12 py-20 bg-secondary/30">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-2xl md:text-3xl font-bold">Comment ça fonctionne</h2>
            <p className="text-muted-foreground mt-2">Cinq étapes. Un résultat actionnable.</p>
          </div>
          <div className="space-y-3">
            {STEPS.map(({ num, title, desc }) => (
              <div key={num} className="bg-card border border-border rounded-xl px-6 py-5 flex items-start gap-5">
                <span className="text-xs font-mono font-bold text-primary/40 shrink-0 mt-0.5">{num}</span>
                <div>
                  <p className="font-semibold text-sm">{title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="px-6 md:px-12 py-24 max-w-3xl mx-auto text-center">
        <h2 className="font-serif text-2xl md:text-3xl font-bold">
          Commencez chaque accompagnement avec une méthode claire.
        </h2>
        <p className="text-muted-foreground mt-3 mb-8 max-w-lg mx-auto">
          Créez une session, envoyez le lien à l'apprenant ou au parent, recevez une synthèse pédagogique actionnable.
        </p>
        <Link to="/diagnostics/new">
          <Button size="lg" className="gap-2 px-10">
            Créer une session <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      <footer className="border-t border-border bg-card/50">
        <div className="flex flex-col sm:flex-row items-center justify-between px-6 md:px-12 py-6 max-w-6xl mx-auto gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">FLE Compass</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Outil de découverte pédagogique FLE · Estimation non officielle · Aide à l'enseignement uniquement
          </p>
          <Link to="/settings" className="text-xs text-muted-foreground hover:text-foreground">Confidentialité</Link>
        </div>
      </footer>
    </div>
  );
}