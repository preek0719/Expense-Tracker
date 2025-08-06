export interface ListResponse<T> {
    items: T[];
}

export interface TransactionResponse {
    id: number,
    transactionDate: Date,
    transactionAmount: number,
    transactionType: string,
    userId: string
}

export interface TransactionTypes {
    id: number,
    transactionType: string
}

export interface NewTransaction {
    date: Date,
    transactionAmount: number,
    transactionTypeId: number,
    userId: string
}

export interface NewBudget {
    budget: number,
    userId: string
}

export async function getAllTransactions(): Promise<TransactionResponse[]> {
    const response = await fetch("http://localhost:5152/transactions");
    return await response.json();
}

export async function getAllTransactionTypes(): Promise<TransactionTypes[]> {
     const response = await fetch("http://localhost:5152/transactions/transactionType");
    return await response.json();
}

export async function getTransaction(userId: string): Promise<TransactionResponse[]> {
     const response = await fetch("http://localhost:5152/transaction/${userId}");
    return await response.json();
}

export async function addTransaction(newTransaction: NewTransaction) {
    const response = await fetch("http://localhost:5152/transactions/addTransaction", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(newTransaction), 
    });
    
    if (!response.ok) {
        throw new Error(await response.json())
    }
}

export async function addBudget(newBudget: NewBudget) {
    const response = await fetch("http://localhost:5152/transactions/addBudget", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(newBudget), 
    });
    
    if (!response.ok) {
        throw new Error(await response.json())
    }
}

export async function logIn(email: string, password: string) {
    

    const response = await fetch("http://localhost:5152/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        let errorMessage = "Login Failed";
        try {
             const errorData = await response.json();
             errorMessage = errorData.message || errorMessage;
        } catch {
            errorMessage = response.statusText || errorMessage;
        }

        throw new Error(errorMessage);
    }
    
    return response.json();
}



