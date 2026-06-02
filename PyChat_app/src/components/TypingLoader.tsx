const TypingLoader = () => {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-1">
        <div className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.3s]" />
        <div className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.15s]" />
        <div className="h-2 w-2 animate-bounce rounded-full bg-primary/60" />
      </div>
      <span className="text-xs text-muted-foreground ml-1">Thinking...</span>
    </div>
  );
};

export default TypingLoader;