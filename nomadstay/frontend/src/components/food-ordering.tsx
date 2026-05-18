import { useState, useEffect } from "react";
import { useGetFoodMenu, useCreateFoodOrder } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { AuthModal } from "./auth-modal";
import { useAuth } from "@/lib/auth";

export function FoodOrdering() {
  const { data: menuItems, isLoading } = useGetFoodMenu();
  const createOrder = useCreateFoodOrder();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [cart, setCart] = useState<{id: number, quantity: number}[]>([]);
  const [roomNumber, setRoomNumber] = useState("");
  const [guestName, setGuestName] = useState("");
  const [notes, setNotes] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (user?.name) setGuestName(user.name);
  }, [user]);

  const fallbackImages = ["/food-1.png", "/food-2.png"];

  const addToCart = (id: number) => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === id);
      if (existing) {
        return prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { id, quantity: 1 }];
    });
    toast({
      title: "Сагсанд нэмэгдлээ",
      description: "Хоол сагсанд нэмэгдлээ.",
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === id);
      if (existing && existing.quantity > 1) {
        return prev.map(item => item.id === id ? { ...item, quantity: item.quantity - 1 } : item);
      }
      return prev.filter(item => item.id !== id);
    });
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const menuItem = menuItems?.find(m => m.id === item.id);
      return total + (menuItem?.price || 0) * item.quantity;
    }, 0);
  };

  const handleOrder = () => {
    if (!roomNumber || !guestName || cart.length === 0) {
      toast({
        title: "Мэдээлэл дутуу байна",
        description: "Өрөөний дугаар болон нэрээ оруулна уу.",
        variant: "destructive"
      });
      return;
    }

    createOrder.mutate({
      data: {
        roomNumber,
        guestName,
        guestEmail: user?.email,
        notes,
        items: cart.map(item => ({ menuItemId: item.id, quantity: item.quantity }))
      } as any
    }, {
      onSuccess: (data) => {
        toast({
          title: "Захиалга амжилттай",
          description: `Таны хоол ${data.estimatedTime} минутын дараа хүргэгдэнэ.`,
        });
        setCart([]);
        setIsCartOpen(false);
      },
      onError: () => {
        toast({
          title: "Алдаа гарлаа",
          description: "Захиалга өгөх үед алдаа гарлаа.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <>
    <section id="food" className="py-24 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-primary text-sm tracking-[0.2em] uppercase mb-4 font-medium">
            Рум сервис
          </span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground font-medium mb-6">
            Өрөөнд хүргэлт
          </h2>
          <div className="w-24 h-[1px] bg-primary"></div>
          
          <div className="mt-8">
            <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="rounded-none border-foreground uppercase tracking-widest h-12 px-6">
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Сагс ({cart.reduce((acc, item) => acc + item.quantity, 0)})
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md border-border bg-background rounded-none">
                <SheetHeader className="border-b border-border pb-4 mb-6">
                  <SheetTitle className="font-serif text-2xl font-medium uppercase tracking-wider">Таны сагс</SheetTitle>
                </SheetHeader>
                
                {cart.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground font-light">
                    Сагс хоосон байна
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    <div className="flex-1 overflow-y-auto pb-6 space-y-6">
                      {cart.map(cartItem => {
                        const item = menuItems?.find(m => m.id === cartItem.id);
                        if (!item) return null;
                        return (
                          <div key={cartItem.id} className="flex justify-between items-center">
                            <div>
                              <h4 className="font-medium font-serif text-lg">{item.name}</h4>
                              <p className="text-muted-foreground text-sm">₮{item.price.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center space-x-3 border border-border px-2 py-1">
                              <button onClick={() => removeFromCart(cartItem.id)} className="text-muted-foreground hover:text-foreground">
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-sm w-4 text-center">{cartItem.quantity}</span>
                              <button onClick={() => addToCart(cartItem.id)} className="text-muted-foreground hover:text-foreground">
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="pt-6 border-t border-border mt-6">
                        <div className="flex justify-between items-center mb-6">
                          <span className="uppercase tracking-widest text-sm font-medium">Нийт дүн</span>
                          <span className="font-serif text-2xl">₮{getCartTotal().toLocaleString()}</span>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Өрөөний дугаар</label>
                            <Input 
                              value={roomNumber} 
                              onChange={(e) => setRoomNumber(e.target.value)} 
                              className="rounded-none border-border bg-transparent h-12" 
                              placeholder="101"
                            />
                          </div>
                          <div>
                            <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Зочны нэр</label>
                            <Input 
                              value={guestName} 
                              onChange={(e) => !user && setGuestName(e.target.value)} 
                              className={`rounded-none border-border bg-transparent h-12 ${user ? "opacity-70 cursor-not-allowed" : ""}`}
                              placeholder="Нэр"
                              readOnly={!!user}
                            />
                            {user && <p className="text-xs text-muted-foreground mt-1">Акаунтын нэрээр автоматаар дүүргэгдлээ</p>}
                          </div>
                          <div>
                            <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Нэмэлт хүсэлт</label>
                            <Textarea 
                              value={notes} 
                              onChange={(e) => setNotes(e.target.value)} 
                              className="rounded-none border-border bg-transparent min-h-[100px]" 
                              placeholder="Хүсэлт..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-border mt-auto pb-8">
                      <Button 
                        onClick={handleOrder} 
                        className="w-full rounded-none h-14 uppercase tracking-widest"
                        disabled={createOrder.isPending}
                      >
                        {createOrder.isPending ? "Уншиж байна..." : "Захиалга өгөх"}
                      </Button>
                    </div>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            <div className="col-span-full text-center py-12">Уншиж байна...</div>
          ) : (
            menuItems?.map((item, i) => (
              <div key={item.id} className="group bg-card border border-border p-6 flex flex-col">
                <div className="relative aspect-square mb-6 overflow-hidden bg-muted/20">
                  <img 
                    src={item.imageUrl || fallbackImages[i % fallbackImages.length]} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-serif text-2xl font-medium">{item.name}</h3>
                  <span className="text-primary font-medium">₮{item.price.toLocaleString()}</span>
                </div>
                <p className="text-muted-foreground text-sm font-light leading-relaxed mb-6 flex-grow">
                  {item.description}
                </p>
                <Button 
                  variant="outline" 
                  className="w-full rounded-none border-border hover:bg-foreground hover:text-background uppercase tracking-widest text-xs h-12"
                  onClick={() => addToCart(item.id)}
                >
                  Сагсанд нэмэх
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>

      {showAuth && (
        <AuthModal initialTab="login" onClose={() => setShowAuth(false)} />
      )}
    </>
  );
}
