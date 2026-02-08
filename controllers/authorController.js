import { readData, writeData } from "../utils/fileHelper.js";

export const getAuthors = (req, res) => {
  const data = readData();

  const result = data.authors.map((author) => {
    // books of this author
    const books = data.books.filter(
      (b) => b.authorId === author.id
    );

    let totalEarnings = 0;

    // calculate royalties
    books.forEach((book) => {
      const sales = data.sales.filter(
        (s) => s.bookId === book.id
      );

      sales.forEach((sale) => {
        totalEarnings += sale.copies * book.royaltyPerSale;
      });
    });

    // withdrawals
    const withdrawn = data.withdrawals
      ?.filter((w) => w.authorId === author.id)
      .reduce((sum, w) => sum + w.amount, 0) || 0;

    return {
      id: author.id,
      name: author.name,
      total_earnings: totalEarnings,
      current_balance: totalEarnings - withdrawn
    };
  });

  res.json(result);
};



/*
  GET /authors/:id
*/
export const getAuthorById = (req, res) => {
  const authorId = Number(req.params.id);

  const data = readData();

  // find author
  const author = data.authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({
      error: "Author not found"
    });
  }

  // books of this author
  const authorBooks = data.books.filter(
    b => b.authorId === authorId
  );

  let totalEarnings = 0;

  const books = authorBooks.map(book => {
    // sales for this book
    const bookSales = data.sales.filter(
      s => s.bookId === book.id
    );

    const totalSold = bookSales.reduce(
      (sum, s) => sum + s.copies,
      0
    );

    const totalRoyalty = totalSold * book.royaltyPerSale;

    totalEarnings += totalRoyalty;

    return {
      id: book.id,
      title: book.title,
      royalty_per_sale: book.royaltyPerSale,
      total_sold: totalSold,
      total_royalty: totalRoyalty
    };
  });

  // withdrawals
  const withdrawn = data.withdrawals
    .filter(w => w.authorId === authorId)
    .reduce((sum, w) => sum + w.amount, 0);

  const response = {
    id: author.id,
    name: author.name,
    email: author.email,
    total_earnings: totalEarnings,
    current_balance: totalEarnings - withdrawn,
    total_books: books.length,
    books
  };

  res.json(response);
};

/*
  GET /authors/:id/sales
*/
export const getAuthorSales = (req, res) => {
  const authorId = Number(req.params.id);

  const data = readData();

  // check author
  const author = data.authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({
      error: "Author not found"
    });
  }

  // author's books
  const authorBooks = data.books.filter(
    b => b.authorId === authorId
  );

  const bookMap = {};

  // quick lookup: bookId -> book
  authorBooks.forEach(book => {
    bookMap[book.id] = book;
  });

  // filter only this author's sales
  const sales = data.sales
    .filter(s => bookMap[s.bookId])
    .map(sale => {
      const book = bookMap[sale.bookId];

      return {
        book_title: book.title,
        quantity: sale.copies,
        royalty_earned: sale.copies * book.royaltyPerSale,
        sale_date: sale.date
      };
    })
    // sort newest first
    .sort((a, b) => new Date(b.sale_date) - new Date(a.sale_date));

  res.json(sales);
};



/*
  POST /withdrawals
*/
export const createWithdrawal = (req, res) => {
  try {
    const { author_id, amount } = req.body;

    if (!author_id || !amount) {
      return res.status(400).json({ error: "Invalid body data" });
    }

    const data = readData();

    const author = data.authors.find(a => a.id === author_id);

    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    if (amount < 500) {
      return res.status(400).json({
        error: "Minimum withdrawal amount is ₹500"
      });
    }

    const books = data.books.filter(b => b.authorId === author_id);

    let earnings = 0;

    books.forEach(book => {
      const sales = data.sales.filter(s => s.bookId === book.id);
      sales.forEach(s => {
        earnings += s.copies * book.royaltyPerSale;
      });
    });

    const withdrawn = data.withdrawals.reduce(
      (sum, w) => w.authorId === author_id ? sum + w.amount : sum,
      0
    );

    const balance = earnings - withdrawn;

    if (amount > balance) {
      return res.status(400).json({
        error: "Insufficient balance"
      });
    }

    const withdrawal = {
      id: Date.now(),
      authorId: author_id,
      amount,
      status: "pending",
      date: new Date().toISOString()
    };

    data.withdrawals.push(withdrawal);

    writeData(data);

    res.status(201).json({
      withdrawal,
      new_balance: balance - amount
    });

  } catch (err) {
    console.error(err); // see error in terminal
    res.status(500).json({ error: "Server error" });
  }
};


//withdrawal details for an author
export const getAuthorWithdrawals = (req, res) => {
  try {
    const authorId = parseInt(req.params.id);

    const data = readData();

    // check author exists
    const author = data.authors.find(a => a.id === authorId);

    if (!author) {
      return res.status(404).json({
        error: "Author not found"
      });
    }

    // filter withdrawals
    const withdrawals = data.withdrawals
      .filter(w => w.authorId === authorId)
      .sort((a, b) => new Date(b.date) - new Date(a.date)) // newest first
      .map(w => ({
        id: w.id,
        amount: w.amount,
        status: w.status,
        created_at: w.date
      }));

    res.json({
      author_id: authorId,
      total_withdrawals: withdrawals.length,
      withdrawals
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
