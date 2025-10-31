interface ButtonProps {
  text: string;
  icon?: string;
}

export default function Button({ text, icon }: ButtonProps) {
  return (
    <button className="bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-[var(--secondary-purple)] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl animate-glow">
      {text}
    </button>
  );
}
