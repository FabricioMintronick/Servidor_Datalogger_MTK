import { Router } from "express";
const AcountRouter = Router();

AcountRouter.get("/", (req, res) => {
  return res.status(200).json({
    ok: true,
    message: "Estas autenticado.",
    data: {
      user: req.user,
    },
  });
});

export default AcountRouter;
