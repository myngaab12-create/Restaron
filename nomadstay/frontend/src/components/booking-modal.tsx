import { useEffect } from "react";
import { useCreateBooking, useGetRoom } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, User, Mail, Phone } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useAuth, type AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const bookingSchema = z.object({
  guestName: z.string().min(2, "Нэрээ оруулна уу"),
  guestEmail: z.string().email("И-мэйл хаяг буруу байна"),
  guestPhone: z.string().optional().or(z.literal("")),
  checkIn: z.date({ required_error: "Ирэх огноо сонгоно уу" }),
  checkOut: z.date({ required_error: "Гарах огноо сонгоно уу" }),
});

export function BookingModal({ roomId, isOpen, onClose }: { roomId: number | null; isOpen: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const { user, isLoggedIn } = useAuth();
  const createBooking = useCreateBooking();
  const { data: room } = useGetRoom(roomId ?? 0, { query: { enabled: !!roomId } });

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      guestName: "",
      guestEmail: "",
      guestPhone: "",
    },
  });

  useEffect(() => {
    if (isLoggedIn && user) {
      form.setValue("guestName", user.name ?? "");
      form.setValue("guestEmail", user.email ?? "");
      form.setValue("guestPhone", (user as any).phone ?? "");
    }
  }, [isLoggedIn, user, isOpen]);

  const onSubmit = (values: z.infer<typeof bookingSchema>) => {
    if (!roomId) return;

    createBooking.mutate({
      data: {
        roomId,
        guestName: values.guestName,
        guestEmail: values.guestEmail,
        guestPhone: values.guestPhone || "",
        checkIn: values.checkIn.toISOString(),
        checkOut: values.checkOut.toISOString(),
      }
    } as any, {
      onSuccess: () => {
        toast({
          title: "Захиалга амжилттай",
          description: "Таны захиалга хүлээн авагдлаа. Бид удахгүй холбогдох болно.",
        });
        form.reset();
        onClose();
      },
      onError: () => {
        toast({
          title: "Алдаа гарлаа",
          description: "Захиалга үүсгэх үед алдаа гарлаа.",
          variant: "destructive"
        });
      }
    });
  };

  const nights = (() => {
    const ci = form.watch("checkIn");
    const co = form.watch("checkOut");
    if (ci && co) {
      const diff = Math.round((co.getTime() - ci.getTime()) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    }
    return 0;
  })();

  const totalPrice = nights > 0 && room ? nights * Number(room.pricePerNight) : 0;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] rounded-none border-border bg-background">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-medium uppercase tracking-wider text-center py-3 border-b border-border mb-2">
            Захиалах {room ? `— ${room.name}` : ''}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

            {isLoggedIn && user ? (
              <div className="bg-muted/50 border border-border px-4 py-3 space-y-2">
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Захиалагчийн мэдээлэл</p>
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>{(user as AuthUser).name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="text-muted-foreground">{(user as AuthUser).email}</span>
                </div>
                {(user as any).phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-muted-foreground">{(user as any).phone}</span>
                  </div>
                )}
              </div>
            ) : (
              <>
                <FormField
                  control={form.control}
                  name="guestName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Зочны нэр</FormLabel>
                      <FormControl>
                        <Input placeholder="Нэр" className="rounded-none border-border bg-transparent h-12 focus-visible:ring-primary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="guestEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">И-мэйл</FormLabel>
                        <FormControl>
                          <Input placeholder="И-мэйл" type="email" className="rounded-none border-border bg-transparent h-12 focus-visible:ring-primary" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="guestPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Утас</FormLabel>
                        <FormControl>
                          <Input placeholder="Утас" className="rounded-none border-border bg-transparent h-12 focus-visible:ring-primary" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="checkIn"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Ирэх огноо</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal rounded-none border-border bg-transparent h-12",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? format(field.value, "yyyy-MM-dd") : <span>Сонгох</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 text-primary opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 rounded-none border-border" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="checkOut"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Гарах огноо</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal rounded-none border-border bg-transparent h-12",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? format(field.value, "yyyy-MM-dd") : <span>Сонгох</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 text-primary opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 rounded-none border-border" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date <= (form.getValues("checkIn") || new Date())}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {nights > 0 && room && (
              <div className="flex justify-between items-center text-sm border-t border-border pt-3">
                <span className="text-muted-foreground">{nights} шөнө × ₮{Number(room.pricePerNight).toLocaleString()}</span>
                <span className="font-semibold text-base">₮{totalPrice.toLocaleString()}</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full rounded-none h-14 uppercase tracking-widest"
              disabled={createBooking.isPending}
            >
              {createBooking.isPending ? "Уншиж байна..." : "Захиалга баталгаажуулах"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}